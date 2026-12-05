// End-to-end check in a real browser: paste the key, check in with a sample, keep a proposed memory,
// see it in the notebook, then delete everything. Records every request that carries the key and
// passes only if the key went to Google and nowhere else.
// Usage: BASE_URL=http://localhost:3100 node --env-file=.env.local scripts/check-byok.mjs [screenshot.png]
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing in env");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const leaks = [];
const google = new Set();
const cspErrors = [];
page.on("console", (m) => {
  if (/Content Security Policy/i.test(m.text())) cspErrors.push(m.text().slice(0, 160));
});
page.on("request", (req) => {
  const blob = `${req.url()}\n${JSON.stringify(req.headers())}\n${req.postData() ?? ""}`;
  if (!blob.includes(KEY)) return;
  const host = new URL(req.url()).host;
  if (host === "generativelanguage.googleapis.com") google.add(host);
  else leaks.push(req.url());
});

await page.goto(BASE + "/");
await page.getByRole("button", { name: "Raising $2M on a waitlist" }).click();
await page.getByLabel("Your Gemini API key").fill(KEY);
await page.getByRole("button", { name: "Use key" }).click();
await page.getByRole("button", { name: "Check in" }).click();

const reply = page.locator(".msg.coach:not([aria-busy])");
const failed = page.locator(".errorline");
await reply.or(failed).first().waitFor({ timeout: 90000 });
if (await failed.count()) {
  console.log("error shown:", await failed.innerText());
  await browser.close();
  process.exit(1);
}
const statement = await page.locator(".under.live .statement").innerText().catch(() => "(no hypothesis lifted)");
const proposed = page.locator(".entry.proposed");
await proposed.first().waitFor({ timeout: 60000 });
const nProposed = await proposed.count();
const firstText = await proposed.first().locator("p").first().innerText();
await proposed.first().getByRole("button", { name: "Keep in memory" }).click();
await page.locator(".entry:not(.proposed):not(.blocked)").first().waitFor({ timeout: 20000 });
await page.waitForTimeout(500);
await page.screenshot({ path: process.argv[2] ?? "byok-result.png", fullPage: false });

await page.goto(BASE + "/notebook");
await page.getByText(firstText).first().waitFor({ timeout: 20000 });
await page.getByRole("button", { name: "Delete everything" }).click();
await page.getByRole("button", { name: /Yes, delete/ }).click();
await page.getByText("Everything is deleted").waitFor();
await browser.close();

const result = { keyRequestsToGoogle: [...google], leaks, cspErrors, hypothesis: statement.slice(0, 90), nProposed, kept: firstText };
console.log(JSON.stringify(result, null, 1));
if (leaks.length || !google.size || cspErrors.length) process.exit(1);
