import { select, zoom, zoomIdentity } from "d3";
import { height, width, phi, position, vertices } from "../map/geometry.ts";
import type { Selection } from "./details.ts";

// Transform only the diagram. The key, details and language controls stay put.
export function enableZoom(svg: SVGSVGElement) {
  const canvas = select(svg);
  const behavior = zoom<SVGSVGElement, unknown>()
    .extent([
      [0, 0],
      [width, height],
    ])
    .translateExtent([
      [-width / 3, -height / 2],
      [(width * 4) / 3, height * 1.5],
    ])
    .scaleExtent([1, 6])
    .clickDistance(5)
    .filter((event) => {
      if (event.type === "wheel" && window.innerWidth <= 1024) return event.ctrlKey;
      return !event.button;
    })
    .on("zoom", ({ transform }) => {
      svg.querySelector("#network")!.setAttribute("transform", transform.toString());
    });
  const constrain = behavior.constrain();
  behavior.constrain((t, view, bounds) => (t.k === 1 ? zoomIdentity : constrain(t, view, bounds)));
  canvas.call(behavior);

  function reset() {
    canvas.call(behavior.transform, zoomIdentity);
  }
  function scale(factor: number) {
    canvas.call(behavior.scaleBy, factor);
  }
  // On a phone a full-network view is too small to read every label.
  // Frame the selected service, allowing for SVG letterboxing and text on either side.
  function fit(selection: Selection) {
    if (!selection) return reset();
    const points =
      "route" in selection ? vertices(selection.route) : [position(selection.station.id)];
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs);
    const y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    const aspect = svg.clientHeight / svg.clientWidth || height / width;
    const k = Math.min(4, width / (x1 - x0 + 310), (width * aspect) / (y1 - y0 + 160));
    if (k <= 1) return reset();
    const frame = zoomIdentity
      .translate(width / 2, height / 2)
      .scale(k)
      .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    canvas.call(behavior.transform, frame);
  }
  document.querySelector("#zoom-in")!.addEventListener("click", () => scale(phi));
  document.querySelector("#zoom-out")!.addEventListener("click", () => scale(1 / phi));
  svg.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") scale(phi);
    if (event.key === "-") scale(1 / phi);
  });
  return { reset, fit };
}
