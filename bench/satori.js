// Usage: node satori.js OUT [COUNT]. With COUNT, prints the milliseconds of each card after the first.
import { writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { bold, card, regular } from "./design.js";

const fonts = [{ name: "Inter", data: regular, weight: 400 }, { name: "Inter", data: bold, weight: 700 }];
const draw = async () => new Resvg(await satori(card, { width: 1200, height: 630, fonts }), { font: { loadSystemFonts: false } }).render().asPng();
writeFileSync(process.argv[2], await draw());
const count = Number(process.argv[3] ?? 0);
if (count) {
  const start = performance.now();
  for (let i = 0; i < count; i++) await draw();
  console.log(((performance.now() - start) / count).toFixed(1));
}
