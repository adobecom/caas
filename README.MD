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

Add `<meta name="c2style" content="on">` to the page's `<head>` before initializing
collections to apply `consonant-Wrapper--c2` to each collection wrapper on its first
render. Scope C2 styles to that class. The class is a styling hook only; it does
not introduce visual styles or change the authored card style. An absent tag or
any content value other than exactly `on` preserves existing styling.

## Contributing

Pull requests are welcome!  If you want to contribute, ask for access to the repository in the #javelin-friends slack channel.  Please do all work from a branch and not a fork so that our e2e repository tests and other pr checks will work as intended.  Additionally we ask that you follow the husky prompts in their entirety (choosing what kind of change you're doing, specifying your ticket number, adding a short description for the change).

## Apache

[Apache](https://choosealicense.com/licenses/apache/) 
