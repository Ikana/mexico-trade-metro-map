import test from "node:test";
import assert from "node:assert/strict";
import { marker, width, height, position, vertices, track } from "../src/map/geometry.ts";
import { renderMap } from "../src/map/renderer.ts";
import { matches, routes, stations } from "../src/map/network.ts";
import { panelContent } from "../src/interactive/details.ts";

test("every route visits its own stops in order, following 45° grid directions", () => {
  const ids = new Map(stations.map((s) => [position(s.id).join(), s.id]));
  assert.equal(ids.size, stations.length);
  for (const r of routes) {
    const points = vertices(r);
    assert.deepEqual(points.map((p) => ids.get(p.join())).filter(Boolean), r.stationIds, r.id);
    assert.doesNotMatch(track(r), /NaN|Infinity/);
    for (let i = 1; i < points.length; i++) {
      const dx = Math.abs(points[i][0] - points[i - 1][0]);
      const dy = Math.abs(points[i][1] - points[i - 1][1]);
      assert.ok(dx + dy > 0 && (!dx || !dy || dx === dy), r.id);
    }
  }
});

test("segments only meet at real stations and never conceal one another", () => {
  const nodes = new Set(stations.map((s) => position(s.id).join()));
  const segments = routes.flatMap((r) => {
    const points = vertices(r);
    return points.slice(1).map(([x, y], i) => {
      const [a, b] = points[i];
      return { route: r.id, a, b, dx: x - a, dy: y - b };
    });
  });
  for (const [i, a] of segments.entries()) {
    for (const b of segments.slice(i + 1)) {
      const x = b.a - a.a,
        y = b.b - a.b;
      const cross = a.dx * b.dy - a.dy * b.dx;
      const pair = a.route + " / " + b.route;
      if (!cross) {
        if (x * a.dy !== y * a.dx) continue;
        const t1 = a.dx ? x / a.dx : y / a.dy;
        const t2 = t1 + (a.dx ? b.dx / a.dx : b.dy / a.dy);
        assert.ok(Math.min(t1, t2) >= 1 || Math.max(t1, t2) <= 0, pair);
      } else {
        const t = (x * b.dy - y * b.dx) / cross;
        const u = (x * a.dy - y * a.dx) / cross;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        assert.ok((t === 0 || t === 1) && (u === 0 || u === 1), pair);
        if (a.route !== b.route)
          assert.ok(nodes.has([a.a + t * a.dx, a.b + t * a.dy].join()), pair);
      }
    }
  }
});

test("the route key includes the planned service in the land network", () => {
  assert.equal(routes.filter((r) => matches(r, "all")).length, 13);
  assert.equal(routes.filter((r) => matches(r, "land")).length, 9);
  assert.equal(routes.filter((r) => matches(r, "maritime")).length, 4);
  assert.deepEqual(
    routes.filter((r) => matches(r, "planned")).map((r) => r.id),
    ["corredor-verde"],
  );
});

for (const lang of ["en", "es"] as const) {
  test(lang + " labels stay inside the map and clear of the floating panels", () => {
    for (const s of stations) {
      const { text, labelX, labelY, anchor } = marker(s, lang);
      const length = text.length * 9;
      const left = labelX - length * { start: 0, middle: 0.5, end: 1 }[anchor];
      assert.ok(left >= 0 && left + length <= width && labelY >= 16 && labelY < height, text);
      if (labelY > height * 0.62) {
        assert.ok(left > width * 0.28 && left + length < width * 0.72, text);
      }
    }
  });

  test(lang + " print and interactive views show all stations and sourced details", () => {
    for (const interactive of [true, false]) {
      const svg = renderMap(lang, interactive);
      assert.equal(svg.match(/class="station-group"/g)?.length, 31);
      assert.equal(svg.match(/class="route-path"/g)?.length, 13);
      assert.doesNotMatch(svg, /undefined|NaN/);
    }
    for (const station of stations) {
      const details = panelContent({ station }, lang);
      assert.match(details, /class="sources"/);
      assert.equal(
        details.match(/class="chip-btn"/g)?.length,
        routes.filter((r) => r.stationIds.includes(station.id)).length,
      );
    }
    for (const route of routes) {
      const details = panelContent({ route }, lang);
      assert.deepEqual(
        [...details.matchAll(/data-station="([^"]+)"/g)].map((m) => m[1]),
        route.stationIds,
      );
      assert.match(details, /class="sources"/);
    }
  });
}
