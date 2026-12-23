/* eslint-env mocha */
const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('../../react/src/js/components/Consonant/Testing/Mocks/config.json');
const cards = require('../../react/src/js/components/Consonant/Testing/Mocks/cards.json');

describe('C2 card integration', () => {
    let server;
    let origin;
    const card = {
        ...cards[0],
        styles: { backgroundImage: '/image.svg', icon: '/image.svg' },
        overlays: {},
        contentArea: {
            title: 'C2 integration card',
            description: 'Authored card description',
            detailText: 'Authored details',
        },
        footer: [{
            left: [],
            center: [],
            right: [{ type: 'link', href: '#read-more', text: 'Read more' }],
        }],
    };

    before(async () => {
        const bundle = fs.readFileSync(path.resolve(__dirname, '../../dist/main.min.js'));
        const css = fs.readFileSync(path.resolve(__dirname, '../../dist/app.css'));
        server = http.createServer((req, res) => {
            const url = new URL(req.url, 'http://localhost');
            if (url.pathname === '/main.js') {
                res.setHeader('Content-Type', 'text/javascript');
                res.end(bundle);
                return;
            }
            if (url.pathname === '/app.css') {
                res.setHeader('Content-Type', 'text/css');
                res.end(css);
                return;
            }
            if (url.pathname === '/cards') {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ cards: [card] }));
                return;
            }
            if (url.pathname === '/image.svg') {
                res.setHeader('Content-Type', 'image/svg+xml');
                res.end('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="blue"/></svg>');
                return;
            }
            const cfg = JSON.parse(JSON.stringify(config));
            cfg.style = 'consonant-2';
            cfg.collection.endpoint = '/cards';
            cfg.collection.cardStyle = url.searchParams.get('style');
            cfg.filterPanel.enabled = false;
            if (url.searchParams.has('hide')) {
                cfg.collection.c2SmallCard = {
                    hideImage: true,
                    hideIcon: true,
                    hideDescription: true,
                    hideCTAs: true,
                };
            }
            res.setHeader('Content-Type', 'text/html');
            res.end(`<!doctype html><html><head><link rel="stylesheet" href="/app.css"></head>
                <body><div id="cards"></div><script src="/main.js"></script><script>
                new window.ConsonantCardCollection(${JSON.stringify(cfg)}, document.querySelector('#cards'));
                </script></body></html>`);
        });
        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(0, '127.0.0.1', resolve);
        });
        origin = `http://127.0.0.1:${server.address().port}`;
    });

    after(async () => {
        if (!server) return;
        server.closeAllConnections();
        await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    });

    ['c2-base', 'c2-small'].forEach((style) => {
        it(`${style} renders fetched content and a working footer link`, async () => {
            await browser.url(`${origin}/?style=${style}-card`);
            const element = await $(`[data-testid="consonant-Card"].${style}`);
            await element.waitForDisplayed();
            await expect(element.$('.consonant-Card-title')).toHaveText(card.contentArea.title);
            await expect(element.$('.consonant-Card-text')).toHaveText(card.contentArea.description);
            await expect(element.$('.consonant-Card-label')).toHaveText(card.contentArea.detailText);
            await expect(element.$('.consonant-Card-header')).toBeDisplayed();
            const link = await element.$('.consonant-LinkInfobit');
            await expect(link).toHaveText('Read more');
            await link.click();
            await expect(browser).toHaveUrl(`${origin}/?style=${style}-card#read-more`);
        });
    });

    it('small card hides optional media, description and actions while retaining its title', async () => {
        await browser.url(`${origin}/?style=c2-small-card&hide`);
        const element = await $('[data-testid="consonant-Card"].c2-small');
        await element.waitForDisplayed();
        await expect(element.$('.consonant-Card-title')).toHaveText(card.contentArea.title);
        await expect(element.$('.consonant-Card-header')).not.toExist();
        await expect(element.$('.consonant-Card-icon')).not.toExist();
        await expect(element.$('.consonant-Card-text')).not.toExist();
        await expect(element.$('.consonant-CardFooter')).not.toExist();
    });
});
