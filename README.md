# Atyrau Explorer

Follow the Ural River through a 3D miniature of Atyrau, Kazakhstan. Fly over Central Bridge, visit the blue dome of Imangali Mosque, or switch to night mode to see the streets light up along both banks.

Built with Three.js and [OpenStreetMap data](#map-data-and-accuracy), the explorer includes **26 stops** across **seven district tours** and one overview tour. The interface and tour descriptions are available in **English**, **Русский** and **Қазақша**.

[Get the offline edition](#open-offline) · [Explore the districts](#tours-and-districts) · [Controls](#controls) · [Run from source](#run-from-source) · [GitHub Pages](#publish-on-github-pages)

![Daytime view of the Ural River winding through Atyrau, with pins for Imangali Mosque, Central Bridge, Retro Park and Munayshy Stadium](./screenshots/atyrau-explorer.jpg)

## Open offline

1. Open [Atyrau.html](./Atyrau.html) on GitHub and click **Download raw file** in the file toolbar.
2. Open the downloaded file in a browser with WebGL 2 support.
3. Select **Play tour** to start at Imangali Mosque, or click a pin to fly straight to a place.

The single HTML file is about 5.6 MB. It contains the 3D scene, map data, textures, fonts and license notices. You can explore offline without installing anything or running a server.

## Tours and districts

The **City overview** tour takes about 45 seconds. It visits Imangali Mosque, Central Bridge, Retro Park, Assumption Cathedral and Munayshy Stadium.

Choose **Districts** to see three nearby places on the map. Select a card for a close-up or press **Play tour** for a 27-second flight through all three stops. On a phone, swipe the cards sideways.

| District | Nearby places |
| --- | --- |
| Central | Makhambet Theatre, Sariyev Art Museum, City Beach |
| Sary Arka | Isatay and Makhambet Square, Dombra Fountain, Satpayev Memorial |
| Kaspiy | Children’s Library, Atyrau University, Burevestnik Stadium |
| Dostyk | Fariza Memorial, Kazakhstan Hotel, Dostyk Sports Court |
| Zhilgorodok | Kurmangazy Palace, Riverside Skate Park, Independence Footbridge |
| Avangard | Keremet Park, Victory Park, Arsenal Cinema |
| Atamura | Mostovoy Canal, Second Street, Gagarin School |

You can pause, skip ahead or go back. Moving the map pauses the tour. Closing it returns you to the selected district.

Use the top-right controls to switch between **Day** and **Night** or change languages during a flight. The browser remembers your language when local storage is available.

## Controls

| Action | Touch | Mouse or keyboard |
| --- | --- | --- |
| Move | Tap the arrows around the compass or drag with two fingers | Click the arrows, press `WASD` or the arrow keys, or drag with the right mouse button |
| Rotate and tilt | Drag with one finger | Drag with the left mouse button, or hold `Shift` and press `A`/`D` to rotate or `W`/`S` to tilt |
| Zoom | Pinch | Scroll or press `+` / `−` |
| Face north | Tap the center of the compass | Click the center of the compass |
| Return to the city overview | Tap **Atyrau** or **Reset view** | Click **Atyrau** or press `Home` |

The physical `WASD` keys work with Russian and Kazakh keyboard layouts. If you enable reduced motion in your system settings, the camera jumps between stops and skips automatic rotation.

## Run from source

Use [Node.js](https://nodejs.org/) 22.12 or newer and npm. Run these commands from the directory containing [package.json](./package.json).

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints in the terminal. The prepared map and images are included in [public/](./public/). Python is only needed to regenerate those assets.

### Build and preview

```sh
npm run build
npm run preview
```

The build creates a static website in `dist/` and repacks `Atyrau.html` for offline use. The preview command serves `dist/` locally. After updating runtime dependencies, run `node scripts/notices.mjs` before building to refresh the bundled license notices.

## Publish on GitHub Pages

GitHub Pages can serve the standalone edition directly from the `docs/` folder.

1. Make sure `docs/index.html` is a copy of `Atyrau.html` on your repository’s default branch. If it’s missing, create the copy and push it to GitHub.
2. On GitHub, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select your default branch and the **`/docs`** folder, then click **Save**.
4. When deployment finishes, open **Visit site** on the Pages settings screen.

After rebuilding the app, replace `docs/index.html` with the updated `Atyrau.html` and push the change to publish it.

## Map data and accuracy

The model covers a square about 6.1 km across, centered at 47.105° N, 51.909° E. District routes use approximate centers and can include nearby places outside district boundaries. Buildings use simplified outlines, and small structures, courtyards and islands may be omitted.

Of the **16,254 building footprints** in the downloadable database, only 21 have usable height tags. The remaining heights are estimates.

| Height source | Footprints | How the height was determined |
| --- | ---: | --- |
| Mapped height | 21 | A usable OpenStreetMap `height` tag |
| Floor count | 8,810 | 3.2 m per mapped floor plus 1 m |
| Building type and area | 7,423 | Estimates based on use and footprint size |

The renderer exaggerates building heights for visibility. Landmarks, rides and sculptures are hand-modeled interpretations. Tree placement, colors, windows, lighting and traffic are illustrative.

### Attribution and licenses

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), from the [Geofabrik Kazakhstan extract](https://download.geofabrik.de/asia/kazakhstan.html) dated 12 December 2026. The [adapted map database](./public/atyrau.json) is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Select **Map data** in the explorer to download it, even offline.

[License notices](./public/notices.txt) cover Three.js (MIT), Lucide (ISC and MIT) and Manrope (SIL Open Font License 1.1).

<details>
<summary>Regenerate the map and tour thumbnails</summary>

To recreate the geometry and textures, use Python 3.12 in a virtual environment and save the Kazakhstan extract as `kazakhstan.osm.pbf` beside `package.json`.

```sh
python -m pip install -r scripts/requirements.txt
python scripts/extract.py kazakhstan.osm.pbf raw.jsonl
python scripts/prepare.py raw.jsonl
npm run build
```

The source PBF for this edition has SHA-256 `e10cf733dcc0aa8953eab5c4bfa74d4c4901f82ec6031b4263d8b186914497da`. The preparation script writes `public/atyrau.json`, `public/terrain.webp` and `public/lamps.webp`. Coordinates are in local metres, with positive x east and positive z south.

When using a newer extract, check the source date in `scripts/prepare.py` and `src/language.js`, the footprint counts above, and the landmark positions and OSM IDs in `src/places.js`, `src/models.js`, `src/district-models.js` and `src/buildings.js`.

To regenerate the 26 card images, start `npm run dev` and run the following in a second terminal with Chrome installed. Use the local URL printed by Vite if the port differs.

```sh
python -m pip install playwright
python scripts/thumbnails.py http://127.0.0.1:5173 --write
npm run build
```

</details>
