# 🚇 Mexico Trade Metro Map

Explore Mexico’s freight network in English or Spanish. The diagram covers 31 stations, nine overland corridors (including one planned line), and four maritime services. Select a line to see the stops in order. Select a station to see connections, freight data, and sources.

[Interactive HTML](./maps/Mexico-Trade-Metro-Map.html) · [A2 PDF](./maps/map-a2.pdf) · [Vector SVG](./maps/map.svg)

Download the HTML from GitHub and open it in a browser. No local server is required.

![Mexico’s freight corridors and maritime routes](./maps/map.svg)

## Run locally

Use Node 22.13+ and npm.

```sh
npm ci
npm run dev
```

Switch languages in the header. Click or tap a station, or use Tab followed by Enter or Space. Zoom with the buttons, a mouse wheel, or a pinch. Drag to pan. Escape resets the view.

## Verify and export

```sh
npm test
npm run build
npm run export:pdf
```

The build writes the Vite site and a directly openable `dist/Mexico-Trade-Metro-Map.html`. The HTML includes the scripts, styles, and data. If Google Fonts is unavailable, the browser uses system fonts.

Run `npm run export:svg` for the bilingual vector sheet alone. The PDF command generates both `dist/map.svg` and `dist/map-a2.pdf` in A2 landscape. It needs Playwright Chromium (`npx playwright install chromium`) or the `rsvg-convert` command from librsvg. Run exports after the build because Vite clears the output directory.

To refresh the files shown above, run the build and PDF export, then copy the results into the repository.

```sh
cp dist/Mexico-Trade-Metro-Map.html dist/map.svg dist/map-a2.pdf maps/
```

## Map geometry

The interactive and print versions share one renderer. Route order and station attributes come from `data/processed`. The schematic positions, label offsets, and intermediate bends live in `src/map/geometry.ts`. The north–south spine sits at the golden section of the span from Tijuana to the US East Coast terminal, rounded to the nearest five units. Straight segments run at multiples of 45°. At each bend the tangent distance is capped at half the shorter adjacent segment so the arcs cannot overlap.

After changing source records, run `npm run data:transform`, `npm run data:graph`, and `npm test`. The tests check station order, shared junctions, segment overlaps, label bounds, and the bilingual detail views.

## Why

- **Nearshoring is exploding**: Mexico surpassed China as #1 US trade partner in 2023
- **No one has made this visualization**: existing maps are either geographic (hard to read) or text-based (boring)
- **US-Mexico freight hit $872.8B in 2025** — 73.6% by truck, 10.9% by rail

## Inspiration

- [Wallenius Wilhelmsen Ocean Trade Maps](https://www.walleniuswilhelmsen.com/what-we-do/ocean-transportation/trade-maps) by Cameron Booth — subway-style shipping route maps
- Harry Beck's London Underground map (1931) — the original schematic transit map

See [BRIEF.md](./BRIEF.md) for the original project brief and [the data dictionary](./data/processed/data-dictionary.md) for field definitions.

## License

[MIT](./LICENSE)
