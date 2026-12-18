/* eslint-env mocha */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const config = require('../../react/src/js/components/Consonant/Testing/Mocks/config.json');
const fixture = require('../../react/src/js/components/Consonant/Testing/Mocks/cards.json')[0];

describe('C2 horizontal card integration', () => {
    let server;
    let origin;

    before(async () => {
        server = http.createServer((req, res) => {
            const url = new URL(req.url, 'http://localhost');
            if (url.pathname === '/main.js' || url.pathname === '/app.css') {
                res.setHeader('Content-Type', url.pathname.endsWith('.css') ? 'text/css' : 'text/javascript');
                const file = url.pathname.endsWith('.css') ? 'app.css' : 'main.min.js';
                res.end(fs.readFileSync(path.resolve(__dirname, '../../dist', file)));
                return;
            }
            if (url.pathname === '/cards') {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                    cards: Array.from({ length: 5 }, (_, index) => ({
                        ...fixture,
                        id: `horizontal-${index}`,
                        contentArea: { title: 'Horizontal card title', detailText: 'Category', description: '6 min read' },
                    })),
                }));
                return;
            }
            const cfg = JSON.parse(JSON.stringify(config));
            cfg.style = 'consonant-2';
            cfg.collection.endpoint = '/cards';
            cfg.collection.cardStyle = 'c2-horizontal-card';
            const variant = url.searchParams.get('variant');
            if (variant) cfg.collection.c2HorizontalCard = { variant };
            if (url.searchParams.has('hideDescription')) cfg.collection.c2HorizontalCard = { hideDescription: true };
            cfg.collection.c2CardBackground = url.searchParams.get('background') || 'default';
            cfg.collection.mode = url.searchParams.get('mode') || 'light';
            cfg.collection.layout = { type: url.searchParams.get('layout') || '1up', gutter: '1x', container: '1200MaxWidth' };
            cfg.collection.setCardBorders = true;
            cfg.filterPanel.enabled = false;
            res.setHeader('Content-Type', 'text/html');
            res.end(`<html><head><link rel="stylesheet" href="/app.css"></head><body>
                <div id="cards"></div><script src="/main.js"></script>
                <script>new window.ConsonantCardCollection(${JSON.stringify(cfg)}, document.getElementById('cards'));</script>
                </body></html>`);
        });
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${server.address().port}`;
    });

    ['light', 'dark', 'darkest'].forEach((mode) => {
        ['default', 'subtle', 'transparent'].forEach((background) => {
            [false, true].forEach((hideDescription) => {
                it(`honors Milo ${mode} ${background} settings with description ${hideDescription ? 'hidden' : 'shown'}`, async () => {
                    await browser.url(`${origin}/?mode=${mode}&background=${background}${hideDescription ? '&hideDescription' : ''}`);
                    await $('.c2-horizontal').waitForDisplayed();
                    const result = await browser.execute(() => {
                        const card = document.querySelector('.c2-horizontal');
                        return {
                            detail: card.querySelector('.consonant-Card-text')?.textContent,
                            background: getComputedStyle(card).backgroundColor,
                            border: getComputedStyle(card).borderTopWidth,
                        };
                    });
                    assert.strictEqual(result.detail, hideDescription ? null : '6 min read');
                    if (background === 'transparent') assert.strictEqual(result.background, 'rgba(0, 0, 0, 0)');
                    if (background === 'subtle') {
                        assert.strictEqual(result.background, mode === 'light' ? 'rgb(248, 248, 248)' : 'rgb(80, 80, 80)');
                        assert.strictEqual(result.border, '0px');
                    } else {
                        assert.strictEqual(result.border, '1px');
                    }
                });
            });
        });
    });

    after(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });

    ['related', 'blog'].forEach((variant) => {
        it(`renders ${variant} cards with the expected visual treatment in both directions`, async () => {
            await browser.url(`${origin}/?variant=${variant}`);
            await $(`.c2-horizontal--${variant}`).waitForDisplayed();
            const result = await browser.execute(() => {
                const card = document.querySelector('.c2-horizontal');
                const title = card.querySelector('.consonant-Card-title');
                const image = card.querySelector('.consonant-Card-header');
                const banner = card.querySelector('.consonant-Card-banner');
                const icon = card.querySelector('.consonant-Card-bannerIconWrapper');
                const styles = () => {
                    const media = getComputedStyle(image);
                    return {
                        left: media.borderTopLeftRadius,
                        right: media.borderTopRightRadius,
                        width: media.width,
                        bannerLeft: Math.round(banner.getBoundingClientRect().left - image.getBoundingClientRect().left),
                        bannerRight: Math.round(image.getBoundingClientRect().right - banner.getBoundingClientRect().right),
                        iconMarginLeft: getComputedStyle(icon).marginLeft,
                        iconMarginRight: getComputedStyle(icon).marginRight,
                    };
                };
                const ltr = styles();
                card.dir = 'rtl';
                const rtl = styles();
                card.classList.add('consonant-u-noBorders');
                const rtlBorderless = styles();
                return {
                    title: title.textContent,
                    titleColor: getComputedStyle(title).color,
                    titleWeight: getComputedStyle(title).fontWeight,
                    titleFamily: getComputedStyle(title).fontFamily,
                    titleSpacing: getComputedStyle(title).letterSpacing,
                    borderColor: getComputedStyle(card).borderTopColor,
                    detail: card.querySelector('.consonant-Card-text')?.textContent,
                    ltr,
                    rtl,
                    rtlBorderless,
                };
            });
            assert.strictEqual(result.title, 'Horizontal card title');
            assert.strictEqual(result.titleColor, 'rgb(0, 0, 0)');
            assert.strictEqual(result.titleWeight, '900');
            assert.match(result.titleFamily, /Adobe Clean Display/i);
            assert.strictEqual(result.titleSpacing, '-0.2px');
            assert.strictEqual(result.borderColor, 'rgb(218, 218, 218)');
            assert.strictEqual(result.ltr.width, '180px');
            assert.notStrictEqual(result.ltr.left, '0px');
            assert.strictEqual(result.ltr.right, '0px');
            assert.strictEqual(result.ltr.bannerRight, 0);
            assert.strictEqual(result.ltr.iconMarginRight, '4px');
            assert.strictEqual(result.rtl.left, '0px');
            assert.notStrictEqual(result.rtl.right, '0px');
            assert.strictEqual(result.rtl.bannerLeft, 0);
            assert.strictEqual(result.rtl.iconMarginLeft, '4px');
            assert.strictEqual(result.rtlBorderless.left, '0px');
            assert.notStrictEqual(result.rtlBorderless.right, '0px');
            if (variant === 'blog') assert.strictEqual(result.detail, '6 min read');
            else assert.strictEqual(result.detail, null);
        });
    });

    ['3up', '4up', '5up'].forEach((layout) => {
        it(`keeps blog text visible in a bordered ${layout} grid`, async () => {
            await browser.url(`${origin}/?variant=blog&layout=${layout}`);
            await $('.c2-horizontal--blog').waitForDisplayed();
            const result = await browser.execute(() => {
                const card = document.querySelector('.c2-horizontal--blog');
                const image = card.querySelector('.consonant-Card-header');
                const title = card.querySelector('.consonant-Card-title');
                const detail = card.querySelector('.consonant-Card-text');
                return {
                    imageWidth: image.getBoundingClientRect().width,
                    titleWidth: title.getBoundingClientRect().width,
                    detailWidth: detail.getBoundingClientRect().width,
                    borderWidth: getComputedStyle(card).borderLeftWidth,
                };
            });
            assert.strictEqual(result.imageWidth, 115);
            assert.strictEqual(result.borderWidth, '1px');
            assert.ok(result.titleWidth > 20, `title width: ${result.titleWidth}`);
            assert.ok(result.detailWidth > 20, `detail width: ${result.detailWidth}`);
        });
    });
});
