import type { Station } from "../types/index.ts";
import { marker } from "../map/geometry.ts";
import { routes, sourceById, stationById, stats, style, type Route } from "../map/network.ts";
import { escapeText as esc } from "../map/renderer.ts";
import { i18n, type Language } from "./copy.ts";

export type Selection = { route: Route } | { station: Station } | null;

const goodsEs: Record<string, string> = {
  automotive: "automotriz",
  electronics: "electrónica",
  machinery: "maquinaria",
  produce: "frutas y verduras",
  "consumer goods": "bienes de consumo",
  distribution: "distribución",
  steel: "acero",
  appliances: "electrodomésticos",
  glass: "vidrio",
  tech: "tecnología",
  software: "software",
  aerospace: "aeroespacial",
  "auto parts": "autopartes",
  textiles: "textiles",
  "medical devices": "equipo médico",
  mining: "minería",
  "automotive assembly": "ensamblaje automotriz",
  leather: "cuero",
  footwear: "calzado",
  agribusiness: "agroindustria",
  agriculture: "agricultura",
  maquiladora: "maquiladora",
  intermodal: "intermodal",
  logistics: "logística",
  petrochemicals: "petroquímicos",
  containers: "contenedores",
  breakbulk: "carga fraccionada",
  "maquiladora goods": "productos de maquila",
  "freight rail": "carga ferroviaria",
  "raw materials": "materias primas",
  "finished vehicles": "vehículos terminados",
  "energy products": "energéticos",
};

const stationTypes = {
  city: ["Inland hub", "Nodo interior"],
  port: ["Maritime port", "Puerto marítimo"],
  "border-crossing": ["Border crossing", "Cruce fronterizo"],
  "terminal-region": ["Maritime destination", "Destino marítimo"],
};

function citations(ids: string[], lang: Language) {
  const entries = ids.map((id) => {
    const s = sourceById.get(id)!;
    const text = esc(`${s.authority} (${s.dataYear})`);
    return s.url && /^https?:\/\//.test(s.url)
      ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${text}</a>`
      : text;
  });
  return `<details class="sources"><summary>${lang === "es" ? "Fuentes" : "Sources"}</summary>
    ${entries.join("<br>")}</details>`;
}

function cargo(item: Station | Route, es: boolean) {
  return item.primaryCommodities.length
    ? `<p class="detail-body">${es ? "Carga" : "Cargo"} · ${item.primaryCommodities.map((g) => esc(es ? (goodsEs[g] ?? g) : g)).join(", ")}</p>`
    : "";
}

function stationInfo(s: Station, es: boolean) {
  const facts = [stationTypes[s.type][es ? 1 : 0]];
  if (s.tradeValueUsd)
    facts.push(
      `USD ${(s.tradeValueUsd / 1e9).toLocaleString("en-US")} ${es ? "mil millones" : "billion"} (${s.tradeValueYear})`,
    );
  if (s.truckCrossingsPerYear)
    facts.push(
      `${s.truckCrossingsPerYear.toLocaleString("en-US")} ${es ? "cruces de camión al año" : "truck crossings per year"}`,
    );
  if (s.containerVolumeTeu) facts.push(`${s.containerVolumeTeu.toLocaleString("en-US")} TEU`);
  if (s.destinationPorts) facts.push(s.destinationPorts.join(", "));
  return facts.map(esc).join("<br>");
}

export function panelContent(selection: Selection, lang: Language) {
  const t = i18n[lang],
    es = lang === "es";
  if (!selection) {
    const metrics = [
      [t.m1Val, t.m1Lbl],
      [t.m2Val, t.m2Lbl],
      [t.m3Val, t.m3Lbl],
    ];
    return `<div class="detail-kicker">${t.overviewKicker}</div>
      <h2 class="detail-title">${t.overviewTitle}</h2>
      <p class="detail-body">${t.overviewBody}</p>
      <div class="detail-metrics">${metrics
        .map(
          ([val, label]) =>
            `<div><div class="metric-val">${esc(val)}</div><div class="metric-lbl">${label}</div></div>`,
        )
        .join("")}</div>
      ${citations([stats.sourceId], lang)}`;
  }
  function header(kicker: string, title: string) {
    return `<div class="panel-header"><span class="detail-kicker">${kicker}</span>
      <button class="close-detail" id="btn-clear-detail" type="button">${t.close}</button></div>
      <h2 class="detail-title">${esc(title)}</h2>`;
  }
  if ("station" in selection) {
    const s = selection.station;
    const chips = routes
      .filter((r) => r.stationIds.includes(s.id))
      .map((r) => {
        const { color, name, casing } = style(r);
        return `<button class="chip-btn" data-route="${esc(r.id)}" type="button">
        <span class="chip-dot" style="background:${color};${casing ? "border:1px solid #333" : ""}"></span>
        ${esc(name[lang])}</button>`;
      });
    return `${header(t.stationKicker, (es ? s.nameEs : s.nameEn).replace(/^→ /, ""))}
      <p class="detail-body">${stationInfo(s, es)}</p>
      ${cargo(s, es)}
      <div class="detail-kicker">${t.connectedRoutes}</div>
      <div class="detail-chips">${chips.join("")}</div>${citations(s.sourceIds, lang)}`;
  }
  const r = selection.route;
  const { name, desc } = style(r);
  const facts =
    "carriers" in r
      ? `${esc(r.transitTimeDays)} ${es ? "días" : "days"} · ${r.carriers.map(esc).join(", ")}`
      : esc(r.totalTradeValue ?? "");
  const chips = r.stationIds.map(
    (id) => `<button class="chip-btn" data-station="${esc(id)}" type="button">
    ${esc(marker(stationById.get(id)!, lang).text)}</button>`,
  );
  return `${header(t.routeKicker + " #" + r.lineNumber, name[lang])}
    <p class="detail-body">${esc(desc[lang])}${facts ? "<br>" + facts : ""}</p>
    ${cargo(r, es)}
    <div class="detail-kicker">${t.stationOrder}</div>
    <div class="detail-chips">${chips.join("")}</div>${citations(r.sourceIds, lang)}`;
}

export function glossary(lang: Language) {
  const es = lang === "es";
  const words = [
    [
      "TEU",
      "A unit of capacity equal to a 20-foot container.",
      "Unidad de capacidad equivalente a un contenedor de 20 pies.",
    ],
    [
      "Maquiladora",
      "A factory that assembles imported parts for export.",
      "Fábrica que ensambla piezas importadas para exportación.",
    ],
    [
      "Intermodal",
      "Moving cargo by several modes in one container.",
      "Transporte por distintos medios en un mismo contenedor.",
    ],
    [
      es ? "Carga fraccionada" : "Breakbulk",
      "Goods loaded individually instead of in containers.",
      "Mercancía que se carga por pieza, sin contenedor.",
    ],
    [
      "Nearshoring",
      "Moving production closer to the destination market.",
      "Traslado de la producción a un país cercano al mercado de destino.",
    ],
    [
      es ? "T-MEC" : "USMCA",
      "United States–Mexico–Canada Agreement, which replaced NAFTA.",
      "Tratado entre México, Estados Unidos y Canadá, que sustituyó al TLCAN.",
    ],
  ];
  return `<details class="sources"><summary>${es ? "Glosario" : "Glossary"}</summary>
    <dl>${words.map(([term, en, mx]) => `<dt>${term}</dt><dd>${es ? mx : en}</dd>`).join("")}</dl></details>`;
}
