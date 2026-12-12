/** Export the print sheet as a single A2 landscape page. */
import { chromium } from "playwright";
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import "./svg.ts";

const svg = fileURLToPath(new URL("../../dist/map.svg", import.meta.url));
const pdf = fileURLToPath(new URL("../../dist/map-a2.pdf", import.meta.url));

if (existsSync(chromium.executablePath())) {
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><meta charset="utf-8">
      <style>body {margin:0} svg {display:block; width:594mm; height:420mm}</style>
      ${readFileSync(svg, "utf-8")}`);
    await page.pdf({ path: pdf, width: "594mm", height: "420mm", printBackground: true });
  } finally {
    await browser.close();
  }
} else {
  // Supports offline installs with librsvg and no Playwright browser cache.
  try {
    execFileSync("rsvg-convert", ["-f", "pdf", "-w", "594mm", "-h", "420mm", "-o", pdf, svg]);
  } catch (cause) {
    throw new Error("Install Chromium with npx playwright install chromium, or install librsvg.", {
      cause,
    });
  }
}
console.log("Exported dist/map-a2.pdf (A2 landscape)");
