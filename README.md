![HouseSim. Will it fit? Try your furniture before you move.](docs/banner.jpg)

# HouseSim

**Walk through a listing, try furniture at scale, and see where the afternoon sun lands.**

A 90 cm mattress can come with a [105 cm bed frame](https://www.ikea.com/kr/ko/p/malm-bed-frame-high-white-stained-oak-veneer-loenset-s29157298/). HouseSim lets you try the full footprint in a room, compare arrangements, and spot a blocked walkway before moving day.

[Watch the 60-second demo](https://github.com/myh4832/HouseSim/raw/refs/heads/main/docs/HouseSim-60s.mp4) · [English captions](docs/HouseSim-60s.en.srt) · [Korean guide](README.ko.md) · [Korean captions](docs/HouseSim-60s.ko.srt)

![Three-dimensional cutaway, three furniture layouts, and a daylight study with a roller blind](docs/tour.gif)

## Run in one command

From the repository root, with Node.js 22.13 or newer and a WebGL 2 browser, run

```sh
node server.mjs
```

Open [HouseSim on localhost](http://127.0.0.1:4321/). The included templates work offline. Dependencies for the viewer are bundled. HouseSim opens in English. Switch to [Korean](http://127.0.0.1:4321/?lang=ko) or back to [English](http://127.0.0.1:4321/?lang=en) in the home picker. The server binds to the loopback address and accepts a `PORT` override.

## Recreate the demo

1. Start with the [35.75 m² apartment](http://127.0.0.1:4321/). Choose **Bedroom** to enter the bedroom. Drag to look around. Click a floor point or room label to jump there instantly. Use WASD, arrow keys or the on-screen stick for continuous movement.
2. Open [layout comparison](http://127.0.0.1:4321/?compare=1). With an empty room, **Auto layout** tries a bed, desk and drawer unit. With an existing arrangement, it uses your furniture. Lock any item that must stay put. Press **Apply layout** to save the selected layout.
3. Try [product search](http://127.0.0.1:4321/?products=1) with MICKE or 803.542.76. Check the outer dimensions. Use photos, enter measurements manually, or import a self-contained GLB up to 24 MB.
4. Open [daylight](http://127.0.0.1:4321/?sun=1). Set December 21, southwest, then compare 09:00 with 15:00. Under **Fixtures & view**, adjust the blind.
5. Also try the [studio](http://127.0.0.1:4321/?home=studio) and [partitioned flat](http://127.0.0.1:4321/?home=split).

## Bring another listing

Use **Add home**. Paste a supported Zigbang share link or a Naver Real Estate map URL with a selected listing. If the source has insufficient public data, paste a description or enter the usable area, room type, width and photos. Open the house selector in the top-left corner to revisit saved rooms.

The showcase apartment is a hand-modeled interpretation of a published floor plan. For new listings, HouseSim estimates room proportions from area and image cues. It can miss structural details, exact clearances and obstructions. Treat it as a planning tool and verify critical measurements on site.

## How it works

| Component | Implementation |
| --- | --- |
| Room and surfaces | Three.js, procedural geometry, baked lighting for the templates and custom shaders in `public/tour/room.mjs` |
| Navigation and arrangement | Metric footprints, headroom, reserved zones, walkable grid checks and ranked alternatives in `planner.mjs` |
| Furniture | Product dimensions, silhouette approximation and GLB support in `product-assets.mjs` |
| Daylight | Solar position in Korean standard time, projected shadows, window direction and approximate obstructions in `solar.mjs` and `daylight.mjs` |
| Imports | Local Node HTTP adapter, URL handling and public product metadata in `api/` and `lib/` |

Layouts and user-added images are kept in browser storage for the current origin. Link lookups send the supplied URL or search term to your local server, which contacts the relevant provider. Use public links. Third-party pages can restrict automated access and product dimensions may be missing. Verify the displayed measurements before placing an item. This release omits broker photos and storefront image files. The demo film uses the viewer's actual geometry and selected layouts with titles and controls composed for video.

## Checks

```sh
npm test
```

The tests cover the bundled assets, listing parsing, metric sizing, room geometry, navigation, layout collisions and daylight. They run without remote data. For attribution and implementation limits, see [Sources and credits](NOTICES.md).
