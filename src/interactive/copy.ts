import { stations, corridors, maritime, stats } from "../map/network.ts";

export type Language = "en" | "es";
const stationCount = stations.length;
const landCount = corridors.length;
const seaCount = maritime.length;
const { total, truck, rail, year } = stats;

export const i18n = {
  en: {
    brand: "Mexico Trade Metro Map",
    stats: `${year} US–MX: ${total} · ${truck} Truck · ${rail} Rail`,
    reset: "Reset View",
    langTag: "ESPAÑOL",
    keyTitle: `Corridors (${landCount} Land · ${seaCount} Maritime)`,
    filters: { all: "All", land: "Land", maritime: "Maritime", planned: "Planned" },
    overviewKicker: `Network Overview · ${year}`,
    overviewTitle: "Mexican Freight System",
    overviewBody: `Schematic transit diagram of Mexico’s ${stationCount} key freight nodes, ${landCount} land corridors, and ${seaCount} maritime routes. Not to scale. Click any station or corridor to inspect connections.`,
    m1Val: `${total}`,
    m1Lbl: `US–MX Freight`,
    m2Val: `${truck}`,
    m2Lbl: `By Truck`,
    m3Val: `${rail}`,
    m3Lbl: `By Rail`,
    stationKicker: "Station Node",
    routeKicker: "Corridor",
    connectedRoutes: "Connected Corridors",
    stationOrder: "Stations in Order",
    close: "Clear",
  },
  es: {
    brand: "Mapa de comercio de México",
    stats: `${year} EEUU–MX: ${total} · ${truck} Autotransporte · ${rail} Ferrocarril`,
    reset: "Restablecer",
    langTag: "ENGLISH",
    keyTitle: `Corredores (${landCount} Terrestres · ${seaCount} Marítimos)`,
    filters: { all: "Todos", land: "Terrestre", maritime: "Marítimo", planned: "Planeado" },
    overviewKicker: `Resumen de la Red · ${year}`,
    overviewTitle: "Sistema de Carga de México",
    overviewBody: `Diagrama esquemático de los ${stationCount} nodos clave, ${landCount} corredores terrestres y ${seaCount} rutas marítimas de México. Sin escala. Haz clic en cualquier estación o corredor.`,
    m1Val: `${total}`,
    m1Lbl: `Carga EEUU–MX`,
    m2Val: `${truck}`,
    m2Lbl: `Autotransporte`,
    m3Val: `${rail}`,
    m3Lbl: `Ferrocarril`,
    stationKicker: "Nodo / Estación",
    routeKicker: "Corredor",
    connectedRoutes: "Corredores Conectados",
    stationOrder: "Estaciones en Orden",
    close: "Limpiar",
  },
};
