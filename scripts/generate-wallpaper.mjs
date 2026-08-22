/**
 * Generates the Rahatoon wallpaper: an original girih construction.
 *
 * The geometry is real, not decorative texture. Twelve-point star rosettes
 * (shamsa) sit on a triangular lattice. Twelve-fold symmetry is one of the few
 * that tiles the plane periodically, which is exactly why it recurs so often in
 * Persian architecture, and it means the pattern repeats without seams or the
 * mesh artefacts a forced ten-fold lattice produces.
 *
 * Each rosette is the star polygon {12/5}, so its inner radius is derived from
 * the construction rather than eyeballed. Adjacent rosettes meet tip to tip
 * along the six lattice directions. The remaining six tips of every star point
 * into the triangular interstices, where a hexagonal knot closes the strapwork,
 * which is how the historical patterns resolve those gaps.
 *
 * At a glance it reads as a dark desktop wallpaper. Up close it resolves into
 * Islamic geometric construction.
 *
 * Run: node scripts/generate-wallpaper.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.join(process.cwd(), "public", "wallpaper");

const WIDTH = 2560;
const HEIGHT = 1600;

/** Rosette tip radius, in px. */
const R = 132;
/** Tip-to-tip spacing along the six lattice directions. */
const D = 2 * R;

/**
 * Star polygon {12/5}: the inner radius follows from the construction, giving
 * the sharp twelve-point star of Persian tilework rather than an arbitrary one.
 */
const POINTS = 12;
const SKIP = 5;
const INNER_RATIO =
  Math.cos((SKIP * Math.PI) / POINTS) / Math.cos(((SKIP - 1) * Math.PI) / POINTS);

const THEMES = {
  dark: {
    name: "girih-dark",
    from: "#0d3b39",
    via: "#123048",
    to: "#171a3d",
    bloom: "rgba(120, 220, 210, 0.17)",
    strap: "rgba(228, 246, 243, 0.10)",
    strapFine: "rgba(228, 246, 243, 0.055)",
    core: "rgba(228, 246, 243, 0.05)",
  },
  light: {
    name: "girih-light",
    // Deeper and more saturated than a plain off-white: at very low contrast a
    // pale ground leaves the geometry invisible and the desktop reads as flat
    // grey, and it gives icon labels nothing to sit against.
    from: "#bcd2ce",
    via: "#a9c2d3",
    to: "#a7abd0",
    bloom: "rgba(255, 255, 255, 0.34)",
    strap: "rgba(18, 48, 60, 0.14)",
    strapFine: "rgba(18, 48, 60, 0.085)",
    core: "rgba(18, 48, 60, 0.07)",
  },
};

const pt = (x, y) => `${x.toFixed(2)},${y.toFixed(2)}`;

function polygonPath(vertices) {
  return `M ${vertices.map(([x, y]) => pt(x, y)).join(" L ")} Z`;
}

function regularPolygon(cx, cy, radius, sides, rotation = 0) {
  const out = [];
  for (let k = 0; k < sides; k++) {
    const a = rotation + (k * 2 * Math.PI) / sides;
    out.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
  }
  return out;
}

/** Twelve-point star: 24 vertices alternating between tip and valley radius. */
function starVertices(cx, cy, radius) {
  const inner = radius * INNER_RATIO;
  const step = Math.PI / POINTS;
  const out = [];
  for (let k = 0; k < POINTS * 2; k++) {
    const a = -Math.PI / 2 + k * step;
    const rad = k % 2 === 0 ? radius : inner;
    out.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return out;
}

/** Triangular lattice points plus the centroids of both triangle orientations. */
function lattice() {
  const v1 = [D, 0];
  const v2 = [D / 2, (D * Math.sqrt(3)) / 2];

  const centres = [];
  const knots = [];
  const span = 16;

  const inBounds = ([x, y]) =>
    x > -1.5 * R && x < WIDTH + 1.5 * R && y > -1.5 * R && y < HEIGHT + 1.5 * R;

  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      const p = [i * v1[0] + j * v2[0], i * v1[1] + j * v2[1]];
      if (inBounds(p)) centres.push(p);

      for (const f of [1 / 3, 2 / 3]) {
        const k = [p[0] + f * (v1[0] + v2[0]), p[1] + f * (v1[1] + v2[1])];
        if (inBounds(k)) knots.push([k, f === 1 / 3 ? 0 : Math.PI / 6]);
      }
    }
  }
  return { centres, knots };
}

function buildSvg(theme) {
  const { centres, knots } = lattice();

  const stars = centres.map(([x, y]) => polygonPath(starVertices(x, y, R)));
  const rings = centres.map(([x, y]) =>
    polygonPath(regularPolygon(x, y, R * INNER_RATIO, POINTS, -Math.PI / 2)),
  );
  const cores = centres.map(([x, y]) =>
    polygonPath(regularPolygon(x, y, R * 0.3, POINTS, -Math.PI / 2)),
  );
  const gaps = knots.map(([[x, y], rot]) =>
    polygonPath(regularPolygon(x, y, R * 0.34, 6, rot)),
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="ground" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.from}"/>
      <stop offset="52%" stop-color="${theme.via}"/>
      <stop offset="100%" stop-color="${theme.to}"/>
    </linearGradient>
    <radialGradient id="bloom" cx="0.28" cy="0.16" r="0.8">
      <stop offset="0%" stop-color="${theme.bloom}"/>
      <stop offset="100%" stop-color="transparent"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.8">
      <stop offset="55%" stop-color="transparent"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.26)"/>
    </radialGradient>
    <filter id="soften" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="0.6"/>
    </filter>
  </defs>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#ground)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bloom)"/>

  <g fill="none" filter="url(#soften)" stroke-linejoin="round" stroke-linecap="round">
    <g stroke="${theme.strapFine}" stroke-width="1.2">
      ${gaps.map((d) => `<path d="${d}"/>`).join("\n      ")}
    </g>
    <g stroke="${theme.strapFine}" stroke-width="1.2">
      ${rings.map((d) => `<path d="${d}"/>`).join("\n      ")}
    </g>
    <g stroke="${theme.strap}" stroke-width="1.8">
      ${stars.map((d) => `<path d="${d}"/>`).join("\n      ")}
    </g>
    <g stroke="${theme.core}" stroke-width="1.2">
      ${cores.map((d) => `<path d="${d}"/>`).join("\n      ")}
    </g>
  </g>

  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#vignette)"/>
</svg>`;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const theme of Object.values(THEMES)) {
  const buf = Buffer.from(buildSvg(theme));

  await sharp(buf, { density: 96 })
    .avif({ quality: 62, effort: 4 })
    .toFile(path.join(OUT_DIR, `${theme.name}.avif`));

  await sharp(buf, { density: 96 })
    .webp({ quality: 82 })
    .toFile(path.join(OUT_DIR, `${theme.name}.webp`));

  const { size } = fs.statSync(path.join(OUT_DIR, `${theme.name}.avif`));
  console.log(`${theme.name}.avif  ${(size / 1024).toFixed(1)} kB`);
}

console.log("wallpaper generated");
