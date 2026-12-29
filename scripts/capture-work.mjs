/**
 * Takes the portfolio screenshots (public/work/*.jpg) from the live websites, on a computer and on a phone.
 *
 *   npm install --no-save playwright-core
 *   node scripts/capture-work.mjs            all projects
 *   node scripts/capture-work.mjs lacta      only one
 *
 * Uses the Chrome or Chromium installed on this computer.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const SITES = {
  lacta: "https://lacta.ro",
  agustina: "https://agustinaflamenco.com",
  pflege: "https://pflegemitkopfundherz.at",
};
/** The window has a normal size, so each site looks as visitors see it; the picture goes further down the page. */
const SCREENS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, picture: 1500 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, picture: 1100 },
};
/** Opening videos and entrance animations get this long before the picture is taken */
const WAIT_MS = Number(process.env.WAIT_MS) || 5000;

async function openBrowser() {
  for (const options of [{ channel: "chrome" }, { executablePath: "/usr/bin/chromium" }, { executablePath: "/snap/bin/chromium" }, {}]) {
    try {
      return await chromium.launch(options);
    } catch {
      // try the next one
    }
  }
  console.error("No Chrome or Chromium found. Run: npx playwright-core install chromium");
  process.exit(1);
}

const only = process.argv.slice(2);
const browser = await openBrowser();
mkdirSync("public/work", { recursive: true });
let failed = false;
for (const [key, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(key)) continue;
  for (const [kind, { picture, ...screen }] of Object.entries(SCREENS)) {
    const context = await browser.newContext(screen);
    try {
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "load", timeout: 45_000 });
      // Scroll down and back, so images and sections that load on scroll are there
      await page.mouse.wheel(0, picture);
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(WAIT_MS);
      const path = `public/work/${key}-${kind}.jpg`;
      await page.screenshot({ path, type: "jpeg", quality: 85, fullPage: true, clip: { x: 0, y: 0, width: screen.viewport.width, height: picture } });
      console.log(`Saved ${path}`);
    } catch (err) {
      failed = true;
      console.error(`${key} ${kind}: ${err.message.split("\n")[0]}`);
    }
    await context.close();
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
