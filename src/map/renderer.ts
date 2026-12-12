import type { Language } from "../interactive/copy.ts";
import { marker, track } from "./geometry.ts";
import { routes, stations, style } from "./network.ts";

export function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Both render targets use the same geometry, path outlines, station sizes
// and labels. Presentation attributes also work in standalone SVG viewers.
export function renderMap(lang: Language, interactive = false): string {
  const geo = [
    [620, 40, lang === "es" ? "EE. UU." : "USA"],
    [275, 230, "PACÍFICO"],
    [1165, 375, "GOLFO DE MÉXICO"],
    [1270, 425, "CARIBE"],
  ].map(
    ([x, y, text]) =>
      `<text x="${x}" y="${y}" class="geo-label" font-size="15" fill="#b0b0b0" letter-spacing="2" text-anchor="middle">${text}</text>`,
  );

  const lines = routes.map((route) => {
    const { name, width, color, dashed, casing } = style(route);
    const d = track(route);
    const label = escapeText(name[lang]);
    const hit = interactive ? `<path d="${d}" stroke="transparent" stroke-width="16" />` : "";
    return `<g data-route="${escapeText(route.id)}" aria-label="${label}" class="track">
      ${interactive ? `<title>${label}</title>` : ""}
      ${hit}
      ${casing ? `<path class="route-casing" d="${d}" stroke="#333" stroke-width="${width + 3}"/>` : ""}
      <path class="route-path" d="${d}" stroke="${color}" stroke-width="${width}"${dashed ? ' stroke-dasharray="8 6"' : ""}/>
    </g>`;
  });

  const nodes = stations.map((station) => {
    const { x, y, radius, labelX, labelY, anchor, text } = marker(station, lang);
    const hub = routes.filter((route) => route.stationIds.includes(station.id)).length > 1;
    const title = escapeText(lang === "es" ? station.nameEs : station.nameEn);
    const hit = interactive
      ? `<title>${title}</title><circle cx="${x}" cy="${y}" r="18" fill="transparent"/>`
      : "";
    return `<g class="station-group" data-station="${escapeText(station.id)}" ${interactive ? 'tabindex="0" role="button"' : ""} aria-label="${title}">
      ${hit}
      <circle class="station-dot" cx="${x}" cy="${y}" r="${radius}" stroke="#333" stroke-width="${hub ? 2.5 : 2}" fill="white"/>
      <text class="station-label${hub ? " hub-label" : ""}" x="${labelX}" y="${labelY}" text-anchor="${anchor}" font-size="${hub ? 16 : 14}">${escapeText(text)}</text>
    </g>`;
  });

  return `<g id="network" font-weight="700" fill="#080808">
    ${geo.join("")}
    <g id="routes-layer" fill="none" stroke-linecap="round" stroke-linejoin="round">${lines.join("")}</g>
    <g id="stations-layer">${nodes.join("")}</g>
  </g>`;
}
