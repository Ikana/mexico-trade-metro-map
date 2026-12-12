import type { Corridor, MaritimeRoute, Station } from "../types/index.ts";
import stationData from "../../data/processed/stations.json";
import corridorData from "../../data/processed/corridors.json";
import maritimeData from "../../data/processed/maritime.json";
import headlines from "../../data/processed/headlines.json";
import sources from "../../data/processed/sources.json";
import { routeStyles } from "./styles.ts";

export const stations = stationData as Station[];
export const corridors = corridorData as Corridor[];
export const maritime = maritimeData as MaritimeRoute[];
export const stationById = new Map(stations.map((s) => [s.id, s]));
export const sourceById = new Map(sources.map((s) => [s.id, s]));

export const routes = [...corridors, ...maritime].sort((a, b) => a.lineNumber - b.lineNumber);
export type Route = Corridor | MaritimeRoute;
export type Filter = "all" | "land" | "maritime" | "planned";

export function matches(route: Route, filter: Filter) {
  switch (filter) {
    case "all":
      return true;
    case "land":
      return "status" in route;
    case "planned":
      return "status" in route && route.status === "planned";
    case "maritime":
      return "ocean" in route;
  }
}

export function style(route: Route) {
  const design = routeStyles[route.id];
  if (!design) throw new Error("Missing design for " + route.id);
  const width = { high: 6, medium: 5, low: 4 }[route.lineWeight];
  return {
    ...design,
    width: "ocean" in route ? 3.5 : width,
    dashed: route.lineStyle !== "solid",
    casing: design.color === "#ffffff",
  };
}

// Keep the headline values tied to one reporting year. The dataset currently
// stores the rail share in the same sentence as the truck share.
const total = headlines.find((h) => h.id === "total-trade-2025")!;
const modes = headlines.find((h) => h.id === "truck-share-2025")!;
const rail = modes.text.match(/([\d.]+%) by rail/)?.[1];
if (!rail || total.sourceId !== modes.sourceId)
  throw new Error("Check freight headline source and shares");
export const stats = {
  total: total.value,
  truck: modes.value,
  rail,
  year: sourceById.get(total.sourceId)!.dataYear,
  sourceId: total.sourceId,
};
