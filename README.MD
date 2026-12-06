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

Left filter panels retain their existing appearance by default. Append `?c=c2`
(or `&c=c2` when other query parameters are present) to opt into the new desktop
header, inline result count, rounded search field, and borderless selected filters.
For example: `/html/test-page.html?c=c2`.
The count follows `collection.showTotalResults` and `collection.i18n.totalResultsText`;
title and clear-button labels remain authored under `filterPanel.i18n.leftPanel`.
With `c=c2`, the collection info bar no longer repeats the result count.
The demo pages use "Filters" and "Clear" labels only when opted in.
The C2 desktop filter panel is 252px wide, with a 16px gap to the collection.
Mobile filter controls are unchanged.
With `c=c2`, card grids use a 12px gap at every viewport width, regardless of the
authored gutter class. Without it, the authored gutter spacing is preserved.

## Contributing

Pull requests are welcome!  If you want to contribute, ask for access to the repository in the #javelin-friends slack channel.  Please do all work from a branch and not a fork so that our e2e repository tests and other pr checks will work as intended.  Additionally we ask that you follow the husky prompts in their entirety (choosing what kind of change you're doing, specifying your ticket number, adding a short description for the change).

## Apache

[Apache](https://choosealicense.com/licenses/apache/) 
