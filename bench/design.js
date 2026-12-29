// The same card for the three programs: text, sizes and colors are those of redraw-card.
import { readFileSync } from "node:fs";

export const logo = `data:image/png;base64,${readFileSync(new URL("../docs/examples/logo.png", import.meta.url), "base64")}`;
const fonts = new URL("./node_modules/@expo-google-fonts/inter/", import.meta.url);
export const regular = readFileSync(new URL("400Regular/Inter_400Regular.ttf", fonts));
export const bold = readFileSync(new URL("700Bold/Inter_700Bold.ttf", fonts));

const el = (style, children) => ({ type: "div", props: { style: { display: "flex", ...style }, children } });

export const card = el(
  { width: 1200, height: 630, padding: "72px 80px 64px", flexDirection: "column", justifyContent: "space-between",
    background: "#14161f", color: "#fff", fontFamily: "Inter", borderBottom: "14px solid #e5484d", boxSizing: "border-box" },
  [
    el({ alignItems: "center", gap: 24, fontSize: 32, fontWeight: 700 }, [
      { type: "img", props: { src: logo, width: 72, height: 72 } }, el({}, "Redraw"),
    ]),
    el({ flexDirection: "column", gap: 20 }, [
      el({ fontSize: 76, fontWeight: 700, lineHeight: 1.14 }, "Cómo pinté 4.000 sprites sin usar la tarjeta gráfica"),
      el({ fontSize: 34, lineHeight: 1.35, opacity: 0.75, width: 700 },
        "Lo que aprendí al escribir una librería de dibujo 2D en Blood, un lenguaje nuevo."),
    ]),
  ],
);

const px = (v) => (typeof v === "number" ? `${v}px` : v);
const plain = new Set(["fontWeight", "lineHeight", "opacity"]);
const css = (style) => Object.entries(style)
  .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${plain.has(k) ? v : px(v)}`).join(";");

// The same tree as HTML, for Chromium.
export function html({ type, props } = card) {
  if (type === "img") return `<img src="${props.src}" width="${props.width}" height="${props.height}">`;
  const inside = typeof props.children === "string" ? props.children : props.children.map(html).join("");
  return `<div style="${css(props.style)}">${inside}</div>`;
}
