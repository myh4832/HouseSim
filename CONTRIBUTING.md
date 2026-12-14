# Contributing to HouseSim

A useful report starts with the decision that was hard to make. Choose a [sample home](https://myh4832.github.io/HouseSim/) and [open an issue](https://github.com/myh4832/HouseSim/issues/new/choose). Include the steps, the furniture dimensions and the result you expected. Avoid private photos, addresses, account details and listing URLs.

## Working on the app

1. Use Node.js 22.13 or later and run `node server.mjs`. Open the [viewer](http://127.0.0.1:4321/) and [homepage](http://127.0.0.1:4321/home).
2. Keep geometry in meters. Show product dimensions in centimeters. Distinguish a measurement someone entered from one derived from a model.
3. Check English and Korean controls, keyboard input, a narrow phone screen and a desktop. Keep the static demo usable without live provider APIs.
4. Run `npm test` and `npm run build`. Add an offline regression test for geometry or parsing changes. Test a saved layout as well as an empty scene.
5. In your pull request, explain what changed for the person viewing the apartment. For visual changes, include a screenshot from a sample room.

Do not contribute private listings, photos or models without redistribution rights. See [credits](NOTICES.md) and [product priorities](docs/product.md).
