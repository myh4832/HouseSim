<a href="https://myh4832.github.io/HouseSim/"><img src="docs/banner.jpg" width="100%" alt="HouseSim — Move in before you sign. Explore the interactive apartment."></a>

<p align="center">
  <strong><a href="https://myh4832.github.io/HouseSim/">Project site ↗</a> &nbsp; · &nbsp;
  <a href="https://myh4832.github.io/HouseSim/tour/view.html?furnished=1">Try it in 3D</a> &nbsp; · &nbsp;
  <a href="https://myh4832.github.io/HouseSim/#demo">Watch 60s</a> &nbsp; · &nbsp;
  <a href="#quick-start">Run locally</a> &nbsp; · &nbsp;
  <a href="README.ko.md">한국어</a></strong>
</p>
<p align="center">
  <a href="https://github.com/myh4832/HouseSim/actions/workflows/test.yml"><img alt="Tests" src="https://github.com/myh4832/HouseSim/actions/workflows/test.yml/badge.svg"></a>
  <a href="https://myh4832.github.io/HouseSim/" title="Open the HouseSim homepage"><img alt="Project site" src="https://github.com/myh4832/HouseSim/actions/workflows/pages.yml/badge.svg"></a>
</p>

# HouseSim

**Walk through a real apartment layout, try your furniture at scale and see where the afternoon sun lands.** HouseSim runs in a WebGL 2 browser. The demo needs no account.

A 90 cm mattress fits in a 100 cm gap. Its [105 cm MALM frame](https://www.ikea.com/kr/ko/p/malm-bed-frame-high-white-stained-oak-veneer-loenset-s29157298/) misses by **5 cm**. [Try changing the gap](https://myh4832.github.io/HouseSim/#fit), then measure what’s left around the bed in a 35.75 m² apartment.

<a href="https://myh4832.github.io/HouseSim/tour/view.html?furnished=1"><img src="docs/tour.gif" width="100%" alt="A 3D apartment cutaway, three possible furniture arrangements and a sun study with a roller blind"></a>

## Try it in your browser

| What do you want to know? | Try this |
| --- | --- |
| Can I get past the bed? | [Open Fit check](https://myh4832.github.io/HouseSim/tour/view.html?fit=1). Select the bed and **Right**. The sample plan leaves 58 cm. Pick **Tape measure** to check any two points. |
| Would the desk work better by the window? | [Compare layouts](https://myh4832.github.io/HouseSim/tour/view.html?compare=1). Lock furniture you want to keep in place, then ask for up to three arrangements. |
| Where does the sun hit at 3 pm? | [Open daylight](https://myh4832.github.io/HouseSim/tour/view.html?furnished=1&sun=1). Set December 21, face southwest and compare 09:00 with 15:00. Adjust the blind. |
| Can I bring my own furniture? | [Find a product](https://myh4832.github.io/HouseSim/tour/view.html?products=1). Try MICKE or 803.542.76, enter outer dimensions, add photos or load a self-contained GLB up to 24 MB. |

**Tour controls** · Drag to look around. Click a floor point or room name to jump there instantly. Walk with WASD, arrow keys or the on-screen stick. Switch between English and Korean in the home picker.

**More spaces** · [21.7 m² studio](https://myh4832.github.io/HouseSim/tour/view.html?home=studio) · [14.59 m² divided flat](https://myh4832.github.io/HouseSim/tour/view.html?home=split) · [Add your own room](https://myh4832.github.io/HouseSim/tour/view.html?add=1)

## Take the plan to a viewing

1. Open **Fit check** from a layout. Each side reports the closest obstruction along the entire edge, including a cabinet that overlaps just one corner.
2. Enter a gap you measured on site. Compare it with the width or depth of the actual item. This value stays separate from the estimated room geometry.
3. **Save PNG** exports a numbered plan, furniture dimensions and the current measurement. **Copy layout link** lets someone preview a sample apartment arrangement before applying it to their own browser.

Layout links include a sample home ID, furniture types, dimensions, positions, rotations, finishes and locks. Anyone with the URL can read them. Custom products travel as simplified shapes. Uploaded files, private labels and listing URLs stay out of the link. Use PNG for custom rooms or plans with over 40 pieces. Check the labels before sharing a PNG.

## Quick start

Use Node.js 22.13 or newer. The viewer and example scenes come bundled.

```sh
git clone https://github.com/myh4832/HouseSim.git
cd HouseSim
node server.mjs
```

Open [the app](http://127.0.0.1:4321/) or [the project homepage](http://127.0.0.1:4321/home). The server listens on the loopback address and accepts a `PORT` override. The sample homes work offline.

| Capability | Public demo | Local app |
| --- | :---: | :---: |
| 3D tours, layouts, measurements, daylight and PNG export | ✓ | ✓ |
| Manual room details, pictures and GLB files | ✓ | ✓ |
| Sample floor plans and bundled furniture | ✓ | ✓ |
| Live lookups for supported Korean listing and product URLs | — | ✓ |

In the local app, choose **Add home** and paste a public Zigbang share link or a Naver Real Estate map link with a selected listing. Availability varies. If details are missing, paste a description or provide the usable floor area, room type, width and photos. Confirm product dimensions when a catalog entry lacks them.

Changes are stored per browser and origin. The local server contacts third-party providers only for requested lookups and their remote assets. Use public links. A localhost layout URL works on another device only if it also runs HouseSim at that address.

## Where the estimates come from

The 35B apartment is a hand-built interpretation of a published plan. New rooms use floor area, optional width and photo cues to estimate proportions. Furniture geometry can be approximate even when the outer dimensions are known. Daylight uses Korean local time, orientation, a clear sky and adjustable obstructions.

**Verify critical dimensions in person.** Check door swings, drawer travel and the delivery path before ordering. A gap on the model says nothing about the elevator.

| Part | Implementation |
| --- | --- |
| Space and materials | [Room geometry](public/tour/room.mjs) and [templates](public/tour/homes.mjs) with Three.js, baked lighting and shaders |
| Layouts and navigation | [Planner](public/tour/planner.mjs) with metric footprints, headroom, reserved zones and walkable routes |
| Measurement and sharing | [Clearance calculation and layout encoding](public/tour/fit.mjs) and [interactive plan](public/tour/review.mjs) |
| Furniture | [Product assets](public/tour/product-assets.mjs), estimated silhouettes and GLB import |
| Daylight | [Solar position](public/tour/solar.mjs) and [window shadows](public/tour/daylight.mjs) |
| Live imports | [Node server](server.mjs) and [listing and product adapters](api/) |

## Development

```sh
npm test
npm run build
```

Tests run offline. The build creates a static site under `dist/` for the `/HouseSim/` URL prefix. For a domain root, use `PAGES_BASE="" npm run build`. GitHub Actions tests changes and publishes the demo from `main`.

Found an awkward corner? [Report a layout problem](https://github.com/myh4832/HouseSim/issues/new/choose) with a sample home and dimensions. Please leave out private photographs and addresses. If this helped you plan a move, a star helps other renters find it.

[Product decisions and roadmap](docs/product.md) · [Contributing](CONTRIBUTING.md) · [Credits and limitations](NOTICES.md) · [Video](docs/HouseSim-60s.mp4) · [English captions](docs/HouseSim-60s.en.srt) · [한국어 자막](docs/HouseSim-60s.ko.srt)
