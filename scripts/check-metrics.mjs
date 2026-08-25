/**
 * Measures the built site in a real browser and asserts every number that
 * docs/design-system.md claims. The values marked "kit" below were read out of
 * the two Figma kits (Big Sur UI Kit, iOS 16 UI Kit) by their own layer names,
 * which are quoted next to each token in app/globals.css.
 *
 * Run against a server already serving the production build:
 *   npx next start & node scripts/check-metrics.mjs http://localhost:3000
 */
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3000";

const failures = [];
const checks = [];

function expect(label, actual, wanted, tolerance = 0) {
  const ok =
    typeof wanted === "number"
      ? Math.abs(actual - wanted) <= tolerance
      : actual === wanted;
  checks.push({ label, actual, wanted, ok });
  if (!ok) failures.push(`${label}: got ${actual}, want ${wanted}`);
}

/** Resolved value of a CSS custom property on <html>, in px where numeric. */
const tokenPx = (page, name) =>
  page.evaluate(
    (n) =>
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(n),
      ),
    name,
  );

const boxHeight = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return box ? Math.round(box.height * 100) / 100 : NaN;
};

// This machine ships a Chromium that may be a different build number to the
// one the pinned Playwright expects, so point at it rather than downloading.
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});

// ---------------------------------------------------------------- macOS -----
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base, { waitUntil: "networkidle" });

  expect("menu bar height (token)", await tokenPx(page, "--menubar-height"), 24);
  expect("menu bar height (rendered)", await boxHeight(page, 'nav[aria-label="Menu bar"]'), 24, 0.5);

  // kit: #03 Tools/Dock/Panel is 806 x 72 holding 50 x 59 Programs 12px apart.
  expect("dock tile (token)", await tokenPx(page, "--dock-tile"), 50);
  expect("dock gap (token)", await tokenPx(page, "--dock-gap"), 12);
  const tile = await page
    .locator('nav[aria-label="Dock"] button, nav[aria-label="Dock"] a')
    .first()
    .boundingBox();
  expect("dock tile (rendered)", Math.round(tile.height), 50, 1);
  expect("dock panel (rendered)", await boxHeight(page, 'nav[aria-label="Dock"]'), 72, 2);

  // Open Finder from the dock and measure its chrome.
  await page.locator('nav[aria-label="Dock"] button[aria-label="Finder"]').click();
  await page.waitForSelector('[role="dialog"], section[aria-label]', { timeout: 5000 });
  await page.waitForTimeout(400);

  // kit: #01 Row Items 180 x 22, #03 Path control 490 x 28,
  //      #05 Fields/#01 Search Fields/#01 Normal 160 x 26.
  expect("list row (token)", await tokenPx(page, "--list-row-height"), 22);
  expect("path bar (token)", await tokenPx(page, "--path-bar-height"), 28);
  expect("toolbar search (token)", await tokenPx(page, "--toolbar-search-height"), 26);
  expect("sidebar width (token)", await tokenPx(page, "--sidebar-width"), 200);

  expect(
    "search field (rendered)",
    await boxHeight(page, 'label:has(input[placeholder*="Search"])'),
    26,
    0.5,
  );
  expect(
    "sidebar row (rendered)",
    await boxHeight(page, 'nav[aria-label="Places"] button'),
    22,
    0.5,
  );

  // kit: the Sidebar frame puts the lights at (20, 20) with no title bar, so
  // Finder's sidebar must clear that strip before its first row.
  expect("traffic inset, unified (token)", await tokenPx(page, "--traffic-inset-unified"), 20);
  expect("traffic inset, title bar (token)", await tokenPx(page, "--traffic-inset"), 8);
  expect("sidebar reserves the lights' strip", await boxHeight(page, "[data-sidebar-reserve]"), 52);
  expect(
    "sidebar runs the window's full height",
    await page.evaluate(() => {
      const strip = document.querySelector("[data-sidebar-reserve]");
      const column = strip.parentElement;
      const win = strip.closest("[data-window]");
      // clientHeight, not the bounding box: the window draws a 1px border on
      // each edge, so its border box is 2px taller than anything inside it.
      return Math.round(column.getBoundingClientRect().height) - win.clientHeight;
    }),
    0,
  );

  // kit: #00 Lights/Default 52 x 12, so 12px lights at a 20px pitch.
  const close = await page.locator('button[aria-label="Close window"]').first().boundingBox();
  const min = await page.locator('button[aria-label="Minimise window"]').first().boundingBox();
  expect("traffic light size", Math.round(close.width), 12, 1);
  expect("traffic light pitch", Math.round(min.x - close.x), 20, 1);

  await page.close();
}

// ------------------------------------------------------------------ iOS -----
{
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
  await page.goto(base, { waitUntil: "networkidle" });

  // kit: StatusBar / Dynamic Island=True, Size=Default is 393 x 59, and its
  // Dynamic Island child is 125 x 37.
  expect("iOS status bar (token)", await tokenPx(page, "--ios-status-height"), 59);
  expect("island width (token)", await tokenPx(page, "--ios-island-width"), 125);
  expect("island height (token)", await tokenPx(page, "--ios-island-height"), 37);
  // kit: TopNavigation iPhone 14 Pro Default is 103 tall, so 59 + 44.
  expect("iOS nav bar (token)", await tokenPx(page, "--ios-navbar-height"), 44);
  // kit: SearchField 343 x 36.
  expect("iOS search field (token)", await tokenPx(page, "--ios-search-height"), 36);
  // kit: AnchoredSheet rounded-[10px] with a 36 x 5 handle.
  expect("iOS sheet radius (token)", await tokenPx(page, "--ios-sheet-radius"), 10);
  expect("iOS sheet handle (token)", await tokenPx(page, "--ios-sheet-handle-width"), 36);
  // kit: HomeIndicator 390 x 34, bar 134 x 5 sitting 8px off the foot.
  expect("home indicator area (token)", await tokenPx(page, "--ios-home-indicator-area"), 34);
  expect("home indicator bar (token)", await tokenPx(page, "--ios-home-indicator-width"), 134);

  await page.close();
}

// --------------------------------------------------------------- iPadOS -----
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.goto(base, { waitUntil: "networkidle" });
  expect("iPad status bar (token)", await tokenPx(page, "--ipad-status-height"), 24);
  expect("iPad dock tile (token)", await tokenPx(page, "--ipad-dock-tile"), 60);
  expect(
    "iPad dock tile (rendered)",
    await boxHeight(page, 'nav[aria-label="Dock"] button'),
    60,
    1,
  );
  await page.close();
}

await browser.close();

for (const c of checks) {
  console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.label}: ${c.actual} (want ${c.wanted})`);
}
console.log(`\n${checks.length - failures.length}/${checks.length} passed`);
if (failures.length) {
  console.error("\n" + failures.join("\n"));
  process.exit(1);
}
