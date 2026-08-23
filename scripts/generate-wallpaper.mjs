/**
 * Generates the Rahatoon wallpapers.
 *
 * These follow the Big Sur and iOS 16 wallpaper language: a deep diagonal
 * ground with a few soft, wide colour blooms drifting across it and a gentle
 * vignette holding the edges. No pattern, no geometry, nothing to read into.
 * It is a backdrop, and it stays out of the way of the chrome in front of it.
 *
 * The artwork is original. Nothing here is traced from or derived from an
 * Apple wallpaper, only the general treatment.
 *
 * Everything is plain gradients with no SVG filters, which keeps the raster
 * step fast: the previous geometric build took minutes, this takes seconds.
 *
 * Run: node scripts/generate-wallpaper.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.join(process.cwd(), "public", "wallpaper");

const WIDTH = 2560;
const HEIGHT = 1600;

/**
 * Each bloom is a wide radial wash. Positions are fractions of the canvas so
 * the composition holds at any aspect ratio once the image is cover-fitted.
 */
const THEMES = {
  dark: {
    name: "surface-dark",
    ground: ["#0a0f26", "#132048", "#221a44"],
    blooms: [
      { cx: 0.26, cy: 0.18, r: 0.72, colour: "#2f6fd0", alpha: 0.5 },
      { cx: 0.78, cy: 0.32, r: 0.6, colour: "#7a45c8", alpha: 0.38 },
      { cx: 0.6, cy: 0.86, r: 0.66, colour: "#1d7fa8", alpha: 0.32 },
      { cx: 0.1, cy: 0.75, r: 0.45, colour: "#3b2a6b", alpha: 0.4 },
    ],
    vignette: "rgba(0,0,0,0.34)",
  },
  light: {
    name: "surface-light",
    ground: ["#dce8fa", "#c3d5f2", "#cdc9ee"],
    blooms: [
      { cx: 0.24, cy: 0.16, r: 0.7, colour: "#ffffff", alpha: 0.72 },
      { cx: 0.8, cy: 0.3, r: 0.58, colour: "#b9c9f4", alpha: 0.55 },
      { cx: 0.62, cy: 0.88, r: 0.64, colour: "#a9d2ea", alpha: 0.45 },
      { cx: 0.08, cy: 0.78, r: 0.44, colour: "#d8c6ee", alpha: 0.5 },
    ],
    vignette: "rgba(38,48,86,0.16)",
  },
};

function buildSvg(theme) {
  const blooms = theme.blooms
    .map(
      (b, i) => `
    <radialGradient id="bloom${i}" cx="${b.cx}" cy="${b.cy}" r="${b.r}">
      <stop offset="0%" stop-color="${b.colour}" stop-opacity="${b.alpha}"/>
      <stop offset="55%" stop-color="${b.colour}" stop-opacity="${(b.alpha * 0.34).toFixed(3)}"/>
      <stop offset="100%" stop-color="${b.colour}" stop-opacity="0"/>
    </radialGradient>`,
    )
    .join("");

  const rects = theme.blooms
    .map((_, i) => `  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bloom${i})"/>`)
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="ground" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.ground[0]}"/>
      <stop offset="50%" stop-color="${theme.ground[1]}"/>
      <stop offset="100%" stop-color="${theme.ground[2]}"/>
    </linearGradient>${blooms}
    <radialGradient id="vignette" cx="0.5" cy="0.48" r="0.78">
      <stop offset="52%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="100%" stop-color="${theme.vignette}"/>
    </radialGradient>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#ground)"/>
${rects}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#vignette)"/>
</svg>`;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const theme of Object.values(THEMES)) {
  const buf = Buffer.from(buildSvg(theme));

  await sharp(buf, { density: 96 })
    .avif({ quality: 64, effort: 4 })
    .toFile(path.join(OUT_DIR, `${theme.name}.avif`));

  await sharp(buf, { density: 96 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, `${theme.name}.webp`));

  const { size } = fs.statSync(path.join(OUT_DIR, `${theme.name}.avif`));
  console.log(`${theme.name}.avif  ${(size / 1024).toFixed(1)} kB`);
}

console.log("wallpaper generated");
