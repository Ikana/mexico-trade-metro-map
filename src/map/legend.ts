import { routes, style, stats } from "./network.ts";
import { escapeText } from "./renderer.ts";

// A three-column bilingual key for the landscape print sheet.
export function printLegend() {
  const rows = routes.map((route, i) => {
    const { name, dashed, color, casing } = style(route);
    const x = 52 + 450 * Math.floor(i / 5),
      y = 836 + 30 * (i % 5);
    const label = dashed ? route.nameEs + " / " + route.nameEn : name.en;
    return `<g transform="translate(${x} ${y})">
      ${casing ? '<path d="M0 0H32" stroke="#333" stroke-width="8"/>' : ""}
      <path d="M0 0H32" stroke="${color}" stroke-width="6"${dashed ? ' stroke-dasharray="8 5"' : ""}/>
      <text x="46" y="5" font-size="15" font-weight="700">${route.lineNumber} · ${escapeText(label)}</text>
    </g>`;
  });
  return `<rect x="28" y="768" width="1384" height="228" rx="12" fill="white" stroke="black"/>
    <text x="52" y="804" font-size="18" font-weight="700">Corredores / Corridors</text>
    <text x="502" y="804" font-size="14">9 · Planeado / Planned</text>
    <text x="952" y="804" font-size="14">10–13 · Marítimos / Maritime</text>
    ${rows.join("")}
    <text x="952" y="931" font-size="14">Tamaño por volumen / Size by volume tier</text>
    <text x="952" y="961" font-size="14">Sin escala / Not to scale · BTS ${stats.year} · v1.0</text>`;
}
