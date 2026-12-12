import type { Station } from "../types/index.ts";
import type { Route } from "./network.ts";

export const width = 1440;
export const height = 720;
export const phi = (1 + Math.sqrt(5)) / 2;
type Point = readonly [number, number];
type Anchor = "start" | "middle" | "end";
type Stop = [x: number, y: number, dx: number, dy: number, anchor: Anchor, shortName?: string];

// Golden section of the span between the western border and the eastern
// shipping terminus. Snap once to preserve exact diagonal junctions.
const west = 140,
  east = 1240;
const spine = Math.round((west + (east - west) / phi) / 5) * 5;

// Schematic coordinates and label offsets, kept separate from the source
// graph's geographic ordering. Both the interactive and print maps use these.
const stops: Record<string, Stop> = {
  ensenada: [west, 160, -14, 5, "end"],
  tijuana: [west, 90, -14, 5, "end"],
  tecate: [205, 90, 0, -14, "middle"],
  mexicali: [270, 90, 0, -14, "middle"],
  nogales: [360, 90, 9, -12, "start"],
  "el-paso-juarez": [520, 80, 16, 5, "start", "Ciudad Juárez"],
  chihuahua: [520, 180, 14, 5, "start"],
  "laredo-nuevo-laredo": [spine, 90, 19, 5, "start", "Nuevo Laredo"],
  "reynosa-mcallen": [910, 140, 0, -14, "middle", "Reynosa"],
  "matamoros-brownsville": [970, 200, 16, 5, "start", "Matamoros"],
  monterrey: [spine, 200, -19, 5, "end"],
  saltillo: [spine, 265, -14, 5, "end"],
  aguascalientes: [640, 310, 0, 25, "middle"],
  "san-luis-potosi": [spine, 340, 14, 5, "start"],
  guadalajara: [560, 415, -16, -8, "end"],
  leon: [640, 415, 0, -14, "middle"],
  irapuato: [700, 415, 0, 25, "middle"],
  celaya: [755, 415, 0, -14, "middle"],
  queretaro: [spine, 415, 16, -9, "start"],
  altamira: [970, 310, -16, 5, "end"],
  manzanillo: [470, 505, 34, -8, "start"],
  "lazaro-cardenas": [560, 595, 16, 5, "start"],
  toluca: [750, 570, 0, 25, "middle"],
  cdmx: [spine, 500, 19, 5, "start", "CDMX"],
  puebla: [860, 570, 0, -15, "middle"],
  veracruz: [955, 500, -17, -22, "end"],
  coatzacoalcos: [1010, 595, -18, 5, "end"],
  "salina-cruz": [950, 670, -14, 5, "end"],
  "terminal-asia": [95, 350, -14, 5, "end"],
  "terminal-europe": [1290, 310, 14, 5, "start"],
  "terminal-us-east": [east, 210, 14, 5, "start"],
};

export function position(id: string): Point {
  if (!stops[id]) throw new Error("Missing map position for " + id);
  return [stops[id][0], stops[id][1]];
}

export function marker(station: Station, lang: "en" | "es") {
  const [x, y, dx, dy, anchor, short] = stops[station.id];
  const name = lang === "es" ? station.nameEs : station.nameEn;
  const radius = { standard: 6, major: 8, mega: 11 }[station.tier];
  return {
    x,
    y,
    radius,
    labelX: x + dx,
    labelY: y + dy,
    anchor,
    text: short ?? name.replace(/^→ /, ""),
  };
}

// Intermediate vertices are keyed by service and departing stop. Endpoints
// always come from stationIds, including the shared Gulf and Pacific stretches.
const bends: Record<string, Record<string, Point[]>> = {
  "linea-azul": { queretaro: [[715, 310]] },
  "linea-verde": { cdmx: [[645, 500]] },
  "linea-amarilla": { monterrey: [[850, 200]] },
  "linea-morada": { veracruz: [[955, 540]], coatzacoalcos: [[1010, 610]] },
  "linea-naranja": { nogales: [[560, 290]] },
  "linea-blanca": { chihuahua: [[520, 190]] },
  "linea-cafe": { puebla: [[885, 570]] },
  "corredor-verde": {
    monterrey: [
      [spine + 12, 188],
      [spine + 12, 102],
    ],
  },
  "pacific-asia-express": {
    ensenada: [
      [140, 210],
      [240, 310],
      [345, 310],
      [470, 435],
    ],
    manzanillo: [
      [470, 525],
      [540, 595],
    ],
    "lazaro-cardenas": [
      [525, 630],
      [500, 630],
      [430, 560],
      [430, 440],
      [340, 350],
    ],
  },
  "transpacific-gateway": {
    "lazaro-cardenas": [
      [560, 575],
      [490, 505],
    ],
    manzanillo: [
      [450, 485],
      [450, 440],
      [340, 330],
      [115, 330],
    ],
  },
  "gulf-europe": {
    veracruz: [
      [980, 475],
      [980, 320],
    ],
  },
  "gulf-us-east": {
    coatzacoalcos: [[1010, 500]],
    veracruz: [[955, 325]],
    altamira: [[1070, 210]],
  },
};

export function vertices(route: Route): Point[] {
  return route.stationIds.flatMap((id) => [position(id), ...(bends[route.id]?.[id] ?? [])]);
}

// Round each turn with tangent circular arcs. The tangent distance is capped
// at half either leg, so even two adjacent bends cannot cross one another.
export function track(route: Route): string {
  const points = vertices(route);
  const [x0, y0] = points[0];
  let d = `M${x0} ${y0}`;
  const fmt = (n: number) => Number(n.toFixed(2));
  for (let i = 1; i < points.length - 1; i++) {
    const [ax, ay] = points[i - 1],
      [x, y] = points[i],
      [bx, by] = points[i + 1];
    const a = Math.hypot(x - ax, y - ay),
      b = Math.hypot(bx - x, by - y);
    const ux = (x - ax) / a,
      uy = (y - ay) / a;
    const vx = (bx - x) / b,
      vy = (by - y) / b;
    const cross = ux * vy - uy * vx;
    if (
      Math.abs(cross) < 1e-6 ||
      route.stationIds.some((id) => {
        const [sx, sy] = position(id);
        return x === sx && y === sy;
      })
    ) {
      d += ` L${x} ${y}`;
      continue;
    }
    const turn = Math.atan2(Math.abs(cross), ux * vx + uy * vy);
    const tangent = Math.tan(turn / 2);
    const cut = Math.min(12 * tangent, a / 2, b / 2);
    const r = fmt(cut / tangent);
    d += ` L${fmt(x - ux * cut)} ${fmt(y - uy * cut)}`;
    d += ` A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${fmt(x + vx * cut)} ${fmt(y + vy * cut)}`;
  }
  return d + " L" + points.at(-1)!.join(" ");
}
