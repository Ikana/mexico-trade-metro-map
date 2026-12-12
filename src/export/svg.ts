import { mkdirSync, writeFileSync } from "node:fs";
import { width } from "../map/geometry.ts";
import { stats } from "../map/network.ts";
import { renderMap, escapeText } from "../map/renderer.ts";
import { printLegend } from "../map/legend.ts";

const dist = new URL("../../dist/", import.meta.url);
mkdirSync(dist, { recursive: true });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="1018" viewBox="0 0 ${width} 1018" font-family="Arimo, Arial, sans-serif" fill="#080808">
  <title>Mapa de comercio de México / Mexico Trade Metro Map</title>
  <rect width="100%" height="100%" fill="#f4f4f4"/>
  <rect x="28" y="20" width="1384" height="50" rx="12" fill="white" stroke="black"/>
  <text x="52" y="52" font-size="20" font-weight="700">Mapa de comercio de México / Mexico Trade Metro Map</text>
  <text x="1388" y="51" text-anchor="end" font-family="Courier Prime, monospace" font-size="15">${stats.year} US–MX · ${escapeText(stats.total)} · ${escapeText(stats.truck)} Camión / Truck · ${escapeText(stats.rail)} Tren / Rail</text>
  <g transform="translate(0 68)">${renderMap("es")}</g>
  ${printLegend()}
</svg>`.replace(/^[ \t]+\n/gm, "");
writeFileSync(new URL("map.svg", dist), svg);
console.log("Exported dist/map.svg");
