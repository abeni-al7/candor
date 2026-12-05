// Renders app/icon.svg to the PNG icons the PWA manifest needs.
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const svg = readFileSync("app/icon.svg", "utf8");
const browser = await chromium.launch();
for (const size of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body>`);
  await page.screenshot({ path: `public/icon-${size}.png`, omitBackground: true });
}
await browser.close();
