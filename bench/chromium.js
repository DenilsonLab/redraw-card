// Usage: node chromium.js OUT [COUNT]. With COUNT, prints the milliseconds of each card after the first.
import { chromium } from "playwright";
import { bold, html, regular } from "./design.js";

const face = (data, weight) => `@font-face{font-family:Inter;font-weight:${weight};src:url(data:font/ttf;base64,${data.toString("base64")})}`;
const page_html = `<style>body{margin:0}${face(regular, 400)}${face(bold, 700)}</style>${html()}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const draw = async (path) => {
  await page.setContent(page_html);
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ path });
};
await draw(process.argv[2]);
const count = Number(process.argv[3] ?? 0);
if (count) {
  const start = performance.now();
  for (let i = 0; i < count; i++) await draw();
  console.log(((performance.now() - start) / count).toFixed(1));
}
await browser.close();
