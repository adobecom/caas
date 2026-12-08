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

Collections retain their existing appearance by default. An explicit `c` URL
parameter takes precedence: `?c=c2` enables C2, while any other value disables it.
When `c` is absent, `<meta name="c2caas" content="on">` in the page's `<head>` enables
C2 before the first render. Only the exact values `c2` and `on` enable C2.
For example: `/html/test-page.html?c=c2` or a page with the metadata tag and no `c`
parameter. `?c=c1` disables C2 even when the metadata is `on`.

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

## Contributing

Pull requests are welcome!  If you want to contribute, ask for access to the repository in the #javelin-friends slack channel.  Please do all work from a branch and not a fork so that our e2e repository tests and other pr checks will work as intended.  Additionally we ask that you follow the husky prompts in their entirety (choosing what kind of change you're doing, specifying your ticket number, adding a short description for the change).

## Apache

[Apache](https://choosealicense.com/licenses/apache/) 
