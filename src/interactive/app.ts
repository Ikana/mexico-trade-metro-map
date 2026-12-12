import { width, height } from "../map/geometry.ts";
import { matches, routes, stationById, style, type Filter } from "../map/network.ts";
import { renderMap, escapeText } from "../map/renderer.ts";
import { i18n, type Language } from "./copy.ts";
import { panelContent, glossary, type Selection } from "./details.ts";
import { enableZoom } from "./responsive.ts";

const svg = document.querySelector<SVGSVGElement>("#metro-svg")!;
const key = document.querySelector<HTMLElement>("#route-list")!;
const panel = document.querySelector<HTMLElement>("#detail-panel")!;
const filters = document.querySelectorAll<HTMLButtonElement>(".filter-btn");
const byId = (id: string) => document.getElementById(id)!;
let lang: Language = "en";
let filter: Filter = "all";
let selected: Selection = null;

svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
panel.tabIndex = -1;

function draw() {
  const t = i18n[lang];
  document.documentElement.lang = lang;
  byId("ui-brand-title").textContent = t.brand;
  byId("ui-nav-stats").textContent = t.stats;
  byId("ui-lang-tag").textContent = t.langTag;
  byId("ui-key-title").textContent = t.keyTitle;
  byId("btn-reset").textContent = t.reset;
  byId("btn-lang").setAttribute(
    "aria-label",
    lang === "es" ? "Cambiar a inglés" : "Switch to Spanish",
  );
  byId("zoom-in").setAttribute("aria-label", lang === "es" ? "Acercar" : "Zoom in");
  byId("zoom-out").setAttribute("aria-label", lang === "es" ? "Alejar" : "Zoom out");
  key.parentElement!.setAttribute("aria-label", t.keyTitle);
  svg.setAttribute("aria-label", t.brand);
  const transform = svg.querySelector("#network")?.getAttribute("transform");
  svg.innerHTML = renderMap(lang, true);
  if (transform) svg.querySelector("#network")!.setAttribute("transform", transform);
  filters.forEach((button) => (button.textContent = t.filters[button.dataset.filter as Filter]));
  key.innerHTML = routes
    .map((r) => {
      const { color, casing, dashed, name } = style(r);
      const swatch = casing ? " is-white" : dashed ? " is-dashed" : "";
      return `<button type="button" class="route-item" data-route="${escapeText(r.id)}">
      <span class="route-swatch${swatch}" style="color:${color};background-color:${dashed ? "transparent" : color}"></span>
      <span class="route-item-name">${escapeText(name[lang])}</span>
      <span class="route-item-num">#${r.lineNumber}</span></button>`;
    })
    .join("");
  update();
}

function update() {
  filters.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("is-active", active);
  });
  const visible = new Set<string>();
  const selectedRoute = selected && "route" in selected ? selected.route : null;
  const selectedStation = selected && "station" in selected ? selected.station : null;
  const activeStops = new Set<string>();
  const activeRoutes = new Set<string>();
  for (const r of routes) {
    if (matches(r, filter)) visible.add(r.id);
    if (
      matches(r, filter) &&
      (!selectedRoute || selectedRoute === r) &&
      (!selectedStation || r.stationIds.includes(selectedStation.id))
    ) {
      activeRoutes.add(r.id);
      r.stationIds.forEach((id) => activeStops.add(id));
    }
  }
  for (const button of key.querySelectorAll<HTMLButtonElement>("[data-route]")) {
    button.hidden = !visible.has(button.dataset.route!);
    const active = selectedRoute?.id === button.dataset.route;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  svg.querySelectorAll<SVGGElement>("[data-route]").forEach((line) => {
    const id = line.dataset.route!;
    line.classList.toggle("route-dimmed", !activeRoutes.has(id));
  });
  svg.querySelectorAll<SVGGElement>("[data-station]").forEach((node) => {
    const id = node.dataset.station!;
    node.classList.toggle("route-dimmed", !activeStops.has(id));
    node.classList.toggle("is-active", selectedStation?.id === id);
    node.setAttribute("aria-pressed", String(selectedStation?.id === id));
  });
  panel.innerHTML = panelContent(selected, lang) + glossary(lang);
  panel.scrollTop = 0;
}

function reset() {
  selected = null;
  filter = "all";
  key.scrollTop = 0;
  viewport.reset();
  update();
}

function choose(target: Element) {
  const item = target.closest<HTMLElement | SVGGElement>("[data-station], [data-route]");
  if (!item) return;
  if (item.dataset.station) {
    const station = stationById.get(item.dataset.station)!;
    selected =
      selected && "station" in selected && selected.station === station ? null : { station };
    if (!routes.some((r) => matches(r, filter) && r.stationIds.includes(station.id)))
      filter = "all";
  } else {
    const route = routes.find((r) => r.id === item.dataset.route)!;
    selected = selected && "route" in selected && selected.route === route ? null : { route };
    if (!matches(route, filter)) filter = "all";
  }
  const insidePanel = panel.contains(item);
  const fromKey = key.contains(item);
  update();
  if (insidePanel) panel.focus({ preventScroll: true });
  if (window.innerWidth <= 1024) {
    viewport.fit(selected);
    if (fromKey || insidePanel) svg.parentElement!.scrollIntoView({ block: "start" });
    else if (selected) panel.scrollIntoView({ block: "nearest" });
  } else if (fromKey) {
    viewport.reset();
  }
}

draw();
const viewport = enableZoom(svg);
byId("btn-lang").addEventListener("click", () => {
  lang = lang === "en" ? "es" : "en";
  draw();
});
byId("btn-reset").addEventListener("click", reset);
filters.forEach((button) =>
  button.addEventListener("click", () => {
    filter = button.dataset.filter as Filter;
    selected = null;
    key.scrollTop = 0;
    viewport.reset();
    update();
  }),
);
for (const el of [svg, key, panel]) {
  el.addEventListener("click", (event) => {
    const target = event.target as Element;
    if (target.closest("#btn-clear-detail")) {
      selected = null;
      viewport.reset();
      update();
      panel.focus({ preventScroll: true });
    } else choose(target);
  });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") reset();
  if ((event.key === "Enter" || event.key === " ") && svg.contains(event.target as Node)) {
    event.preventDefault();
    choose(event.target as Element);
  }
});
