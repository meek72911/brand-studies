# Sarthak Khedkar · Brand studies

Ten independent, fictional concept projects. All prices, product specifications and venues are illustrative. No forms submit to a server. No bookings, sales, external messages or payments are made. These are portfolio studies, not client work.

## Open

Open **src/index.html** in a desktop browser after cloning or downloading this repository. Every route also opens directly, e.g. **src/garage/index.html**. Run the build below to generate the optional one-file edition, **Sarthak-Studio-Index.html**, which embeds all ten routes. Open it in a full browser with JavaScript enabled. File viewers and restrictive in-app previews can block scripts, audio or downloads. No server or installation is required to view either edition.

The standalone version uses local fragment links such as **#site/garage**. Game scores and the ceramics shelf fall back to the current visit inside the sandboxed preview. Use the multi-file version for browser storage where supported. A local path is only usable on a device with the files. 

## The ten sites

| Route | Brief | Motion and interaction | Implementation check |
| --- | --- | --- | --- |
| garage | Make a routine workshop estimate understandable. | A machined rotor settles into position. Pick a vehicle and itemise five services. | Disabled empty state, price and time calculations, downloadable text. |
| coffee | Bring the personality of a Pune coffee cart to a group order. | An illustrated cup moves through the cart identity. Adjust drinks and ticket quantities. | Oat selection, line items, removal and TXT export. |
| watch | Help travellers compare time zones on an analogue watch. | Dial hands track the selected city and preview offset. | Date rollover and daylight-saving transition with fixed browser time. |
| flowers | Make a hand-tied bouquet into a personal card. | Stems and blooms assemble as the arrangement changes. | Stem limits, editing, preview, PNG card and transparent artwork. |
| game | Navigate a night ferry through island puzzles. | A pixel-art boat moves through the harbour. Collect lights and reach the dock. | Hints, undo, keyboard movement and replay. |
| street | Help someone find a jersey size without guessing. | Flip the jersey between prints, then compare a known shirt width. | Cobalt and Chalk colourways, boundary handling and fit-card export. |
| hotel | Plan a quiet stay on the Konkan coast. | Room changes draw a new plan. Compare costs and save dates. | Three nights in Bay, date validation and leap-day checkout. |
| records | Discover original music in an independent record crate. | The vinyl spins during playback. Filter, audition and save a track list. | Generated PCM samples, playback interruption, wraparound and TXT export. |
| bike | Compare road and gravel builds before choosing a frame. | Component and finish changes update the illustrated bicycle. | Geometry details, size choice and SVG build sheet. |
| clay | Explore a ceramic form in different glazes. | Reveal finishes side by side and save a comparison. | Image decoding, comparison slider, saved shelf and PNG export. |

## Development

Edit the HTML, CSS and JavaScript under **src/**. The output directory **dist/** is disposable. Run commands from this project root. Python 3.11+ and Pillow are used for packaging. NumPy is needed for the optional artwork scripts. The tests use the Python Playwright package and a compatible Chromium executable. Set CHROME and CHROMIUM to that executable. If not set, the tests use the compatible Chromium installed by Playwright.

```sh
python scripts/build.py
mkdir -p proof
python scripts/entry.py
python scripts/levels.py
python scripts/pit.py
python scripts/flows.py
python scripts/retail.py
python scripts/objects.py
python scripts/mechanics.py
```

The build copies source files into dist and assembles the standalone edition. The gallery and its thumbnails are already included. After capturing all screenshots, optionally run **python scripts/gallery.py** and **python scripts/sheet.py**, then rebuild. The gallery generator replaces src/index.html and the previews. Entry tests use both final formats. Detailed route scripts default to the source tree. The generated test evidence is not committed.

## Credits and provenance

- Original geometry, graphics and code for these concepts. No stock photography, copied client logos or third-party recordings.
- Rotor, jerseys, coast illustration and sleeves are reproducible using scripts/rotor.py, jersey.py, coast.py and sleeves.py. Run from the root. The original Nila Cove composition comes from the separately preserved recovery. Its working copy adds dated itineraries and comparison totals.
- Watch, coffee cart, flowers, bicycle and harbour use in-page SVG or Canvas artwork. Original Web Audio synthesis powers the previews. The Luma Kiln vessel render and colour processing scripts are luma.py and glazes.py. One mug render is recoloured using the three vase finishes. The runtime image data is bundled.
- Local font files include DM Sans, Bodoni Moda, Space Grotesk, Fraunces, Barlow Condensed and Bebas Neue. Their SIL Open Font License notices are alongside the assets. Other type uses system fonts.
- Interaction references include [Motion scroll](https://motion.dev/docs/scroll), [gestures](https://motion.dev/docs/react-gestures), [reduced motion](https://motion.dev/docs/react-use-reduced-motion), and W3C guidance on [radio groups](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [carousels](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/). These informed keyboard operation, user-controlled transitions and motion preferences. No runtime Motion dependency.
