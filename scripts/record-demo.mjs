// Records a walkthrough video of Candor with Playwright (live site, real Gemini call with your own key).
// The key is put in sessionStorage off camera (never typed on screen).
// Usage: node --env-file=.env.local scripts/record-demo.mjs  ->  demo/*.webm (then add music with ffmpeg)
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "https://candor-coach.vercel.app";
const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY missing in env");
const size = { width: 1440, height: 900 };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: size, recordVideo: { dir: "demo", size } });
const page = await context.newPage();
const pause = (ms = 1600) => page.waitForTimeout(ms);
async function caption(text) {
  await page.evaluate((t) => {
    let el = document.getElementById("demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-caption";
      Object.assign(el.style, {
        position: "fixed", left: "50%", bottom: "28px", transform: "translateX(-50%)", zIndex: "99999",
        background: "#1d1f22", color: "#f6f3ea", padding: "12px 22px", borderRadius: "3px",
        font: "600 20px system-ui, sans-serif", maxWidth: "82vw", textAlign: "center", pointerEvents: "none",
      });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
}
async function go(path, text) {
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle");
  await pause(700);
  if (text) await caption(text);
}

await go("/", "Candor: an AI coach for founders that does not flatter you");
await pause(3500);
await page.getByRole("button", { name: "Raising $2M on a waitlist" }).click();
await caption("A founder's update: raising $2M with only a waitlist");
await pause(3500);
await page.evaluate((k) => {
  sessionStorage.setItem("candor:gemini-key", k);
  window.dispatchEvent(new Event("candor:key"));
}, KEY);
await caption("You bring your own Gemini key. It goes from your browser to Google only");
await pause(3500);
await page.getByRole("button", { name: "Check in" }).click();
await caption("Gemini answers in the browser, streaming");
await page.locator(".msg.coach:not([aria-busy])").first().waitFor({ timeout: 90000 });
await pause(1200);
await caption("It names the riskiest assumption and asks for real evidence");
await pause(5500);
const proposed = page.locator(".entry.proposed");
await proposed.first().waitFor({ timeout: 60000 });
await proposed.first().scrollIntoViewIfNeeded();
await caption("It proposes what to remember. Nothing is saved until you press Keep");
await pause(4000);
await proposed.first().getByRole("button", { name: "Keep in memory" }).click();
await pause(2500);
await go("/notebook", "Your notebook: kept commitments and assumptions, isolated per founder with row-level security");
await pause(4500);
await go("/evals", "Evals on 22 hand-written check-ins: sycophantic replies 59% with a plain prompt, 0% with Candor's");
await pause(5000);
await page.mouse.wheel(0, 600);
await pause(4000);
await go("/review", "Blind review: two replies in random order. You vote before you see which prompt wrote which");
await pause(5000);
await go("/notebook", "You can export or delete everything");
await page.getByRole("button", { name: "Delete everything" }).click();
await pause(1500);
await page.getByRole("button", { name: /Yes, delete/ }).click();
await pause(2500);
await go("/", "Live: candor-coach.vercel.app · Code: github.com/abeni-al7/candor");
await pause(3500);
await context.close();
await browser.close();
