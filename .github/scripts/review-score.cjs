// Review score gate: counts approvals minus change requests from ALLOWED_VOTERS
// and posts the 'review-score-gate' commit status on the PR head.
// Run by review-score.yml and review-score-fork-review.yml. Reads REPO,
// PR_NUMBER, PR_AUTHOR and HEAD_SHA from the environment. Always loaded from
// the base branch, never from the PR, because it runs with a write token.
const { execSync, spawnSync } = require('child_process');
const ALLOWED_VOTERS = [
  'auniverseaway', 'chrischrischris', 'cmiqueo', 'honstar',
  'jedjedjedM', 'jenssingler', 'raissanjay', 'sanrai',
  'sheridansunier', 'shkhan91', 'sukamat',
];
const REQUIRED_SCORE = 1;
const repo = process.env.REPO;
const pr = process.env.PR_NUMBER;
const sha = process.env.HEAD_SHA;
const author = (process.env.PR_AUTHOR || '').toLowerCase();
if (!pr || !sha) { console.log('no pull_request context; skipping'); process.exit(0); }
const voters = new Set(ALLOWED_VOTERS.map(function (s) { return s.toLowerCase(); }));
const raw = execSync('gh api "repos/' + repo + '/pulls/' + pr + '/reviews?per_page=100" --paginate',
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const reviews = JSON.parse(raw);
const latest = new Map();
for (const r of reviews) {
  const l = ((r.user && r.user.login) || '').toLowerCase();
  if (!l || l === author || !voters.has(l)) continue;
  if (r.state === 'APPROVED' || r.state === 'CHANGES_REQUESTED') latest.set(l, r.state);
  else if (r.state === 'DISMISSED') latest.delete(l);
}
let a = 0, b = 0;
for (const s of latest.values()) { if (s === 'APPROVED') a++; else b++; }
const score = a - b;
// Deterministic fast-path: a Dependabot PR that changes only the package
// manifest/lockfile and leaves the shipped bundle byte-identical may use
// build-output-diff NO_CHANGE instead of a human approval.
let fastPass = false;
if (score < REQUIRED_SCORE) {
  let packageOnly = false, ref = '';
  try {
    const prObj = JSON.parse(execSync('gh api "repos/' + repo + '/pulls/' + pr + '"', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
    ref = (prObj.head && prObj.head.ref) || '';
    const files = JSON.parse(execSync('gh api "repos/' + repo + '/pulls/' + pr + '/files?per_page=100"', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }));
    const allowed = new Set(['package.json', 'package-lock.json']);
    packageOnly = files.length > 0 && files.every(function (f) { return allowed.has(f.filename); });
  } catch (e) {}
  const isDependabot = author === 'dependabot[bot]' && /dependabot\//.test(ref);
  if (isDependabot && packageOnly) {
    const readVerdict = function () {
      try {
        const st = JSON.parse(execSync('gh api "repos/' + repo + '/commits/' + sha + '/statuses?per_page=100"', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })).find(function (x) { return x.context === 'build-output-diff'; });
        if (st && /NO_CHANGE/i.test(st.description || '')) return 'NO_CHANGE';
        if (st && /CHANGED/i.test(st.description || '')) return 'CHANGED';
      } catch (e) {}
      return null;
    };
    const runState = function () {
      try {
        const list = (JSON.parse(execSync('gh api "repos/' + repo + '/actions/workflows/output-diff-check.yml/runs?head_sha=' + sha + '&per_page=5"', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })).workflow_runs) || [];
        if (!list.length) return 'none';
        return list.some(function (r) { return r.status !== 'completed'; }) ? 'running' : 'done';
      } catch (e) { return 'running'; }
    };
    // Wait for the diff run to complete, then read its verdict (it builds twice
    // and is slower than this gate's early run, so a snapshot would miss it).
    const deadline = Date.now() + 12 * 60 * 1000;
    let verdict = null;
    for (;;) {
      verdict = readVerdict();
      if (verdict) break;
      const s = runState();
      if (s === 'none') break;
      if (s === 'done') { try { execSync('sleep 8'); } catch (e) {} verdict = readVerdict(); break; }
      if (Date.now() > deadline) break;
      try { execSync('sleep 15'); } catch (e) {}
    }
    fastPass = verdict === 'NO_CHANGE';
  }
}
const pass = score >= REQUIRED_SCORE || fastPass;
const desc = fastPass
  ? 'auto-pass: Dependabot package-only + build-output-diff NO_CHANGE'
  : 'score ' + score + ' (' + a + ' approve, ' + b + ' block), need >= ' + REQUIRED_SCORE;
console.log((pass ? 'PASS: ' : 'BLOCK: ') + desc);
const res = spawnSync('gh', ['api','-X','POST','repos/' + repo + '/statuses/' + sha,
  '-f','state=' + (pass ? 'success' : 'failure'),'-f','context=review-score-gate','-f','description=' + desc],
  { encoding: 'utf8' });
if (res.status !== 0) { console.error('failed to post status: ' + (res.stderr || '')); process.exit(1); }
