/** Inline the one-page Vite production build so it can open without a server. */
import { readFileSync, writeFileSync } from "node:fs";

const dist = new URL("../../dist/", import.meta.url);
const read = (asset: string) => readFileSync(new URL(asset, dist), "utf8");
const html = read("index.html")
  .replace(
    /<script type="module"[^>]*src="\/(assets\/[^"]+\.js)"><\/script>/g,
    (_, src) => `<script type="module">${read(src).replace(/<\/script/gi, "<\\/script")}</script>`,
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g,
    (_, href) => `<style>${read(href)}</style>`,
  );
if (
  !html.includes("<style>") ||
  !html.includes('<script type="module">') ||
  html.includes('="/assets/')
) {
  throw new Error("Expected a single-page Vite build with inlineable assets.");
}
writeFileSync(new URL("Mexico-Trade-Metro-Map.html", dist), html);
console.log("Exported dist/Mexico-Trade-Metro-Map.html");
