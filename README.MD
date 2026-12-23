# Adobe CaaS

Adobe CaaS is a web-based user interface for a cloud-based application. It is built on the React.js library.

## Installation

To install CaaS, simply clone from your fork of the repo:

```
git clone https://github.com/<username>/CaaS
```

Then run:
```
npm install
npm run build
npm run start
```

## Usage

Once installed, you can use the following scripts to build, lint, release, test, and serve the application:

```
npm run build
npm run lint
npm run test:coverage
npm run test:unit
npm run test:e2e
npm run start
```

### C2 collection style opt-in

Collections retain their existing appearance by default. C2 is resolved before
the first render in this order:

1. Config: top-level `style: 'consonant-2'` enables C2 for that collection,
   regardless of the URL or metadata. Other style values fall through.
2. URL: when config does not enable C2, `?v=c2` enables it; any other explicit
   `v` value disables it, even when metadata is `on`.
3. Meta: when config does not enable C2 and `v` is absent,
   `<meta name="c2caas" content="on">` in the page's `<head>` enables C2.

All values are case-sensitive. For a collection-specific opt-in, set:

```js
const config = {
    style: 'consonant-2',
    collection: {
        // Keep the collection's other configuration.
    },
};
```

Top-level `style` selects collection styling; it does not replace
`collection.cardStyle`, which selects the individual card format.

For a horizontal C2 card, set `collection.cardStyle` to `c2-horizontal-card`.
The description is shown by default; set
`collection.c2HorizontalCard.hideDescription` to `true` to hide it. The
previously supported `collection.c2HorizontalCard.variant` values `related`
and `blog` still hide and show the description respectively, unless
`hideDescription` is `true`. Use `collection.c2CardBackground` to select
`default`, `subtle`, or `transparent`. An explicit
`collection.c2HorizontalCard.background` takes precedence for compatibility.
`collection.setCardBorders` controls the border except on the subtle surface.
Set `collection.layout.type` to `1up` for
a one-column grid with wider media. Horizontal cards do not support carousels.

C2 includes a new desktop filter header, inline result count, rounded search
field, and borderless selected filters. Filter styles are scoped to the parent
`.consonant-Wrapper--c2` class; no C2 modifier is added to the filter panel itself.
The count follows `collection.showTotalResults` and `collection.i18n.totalResultsText`;
title and clear-button labels remain authored under `filterPanel.i18n.leftPanel`,
with optional `c2Header` falling back to the existing `header`.
On desktop with an enabled C2 left panel, the collection info bar no longer repeats
the result count. Mobile and disabled-panel result counts are preserved.
The demo pages use "Filters" and "Clear" labels only when opted in.
The C2 desktop filter panel is 252px wide, with a 16px gap to the collection.
Mobile filter controls are unchanged.
C2 card grids use a 12px gap at every viewport width, regardless of the authored
gutter class. Without the opt-in, the authored gutter spacing is preserved.

#### C2 integration tests

After `npm run build`, run the focused browser tests:

```sh
npm run test:e2e-prod -- --spec ./e2e-tests/specs/c2-cards.e2e.js
```

These tests serve the local bundle and card fixtures on an ephemeral port; no
deployed test page or separate server is needed. They cover both C2 card styles,
footer navigation, and small-card visibility options. Feature PRs adding new
components must include a changed `.e2e.js` integration test as well as a
`.spec.js` unit test.

## Contributing

Pull requests are welcome!  If you want to contribute, ask for access to the repository in the #javelin-friends slack channel.  Please do all work from a branch and not a fork so that our e2e repository tests and other pr checks will work as intended.  Additionally we ask that you follow the husky prompts in their entirety (choosing what kind of change you're doing, specifying your ticket number, adding a short description for the change).

## Apache

[Apache](https://choosealicense.com/licenses/apache/) 
