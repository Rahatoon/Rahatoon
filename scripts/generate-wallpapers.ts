/**
 * Wallpaper stand-in generator.
 *
 * The real Big Sur wallpaper set is Apple's and is not redistributed
 * here. These are abstract gradients in the Big Sur palette, exported
 * at 2x and 1x AVIF plus a picker thumbnail, so System Settings has a
 * working picker and the desktop has something to sit on.
 *
 * To swap in the real set: drop <id>.avif, <id>@1x.avif and
 * thumb/<id>.avif into /public/wallpaper keeping the ids used in
 * content/manifest.ts, and delete this script.
 *
 * Run: npm run wallpapers
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const OUT = join(process.cwd(), "public", "wallpaper");
const THUMB = join(OUT, "thumb");

type Blob = { cx: number; cy: number; r: number; color: string; opacity: number };
type Paper = {
  id: string;
  /** Background gradient, top to bottom. */
  stops: [string, string, string];
  blobs: Blob[];
};

const papers: Paper[] = [
  {
    id: "big-sur-day",
    stops: ["#8fd3f4", "#5aa9e6", "#2c6fb5"],
    blobs: [
      { cx: 0.24, cy: 0.72, r: 0.55, color: "#0b3c73", opacity: 0.55 },
      { cx: 0.78, cy: 0.28, r: 0.42, color: "#cdeafd", opacity: 0.5 },
      { cx: 0.55, cy: 0.95, r: 0.6, color: "#06284d", opacity: 0.6 },
    ],
  },
  {
    id: "big-sur-dusk",
    stops: ["#f7c1a0", "#d6799a", "#5b3d84"],
    blobs: [
      { cx: 0.2, cy: 0.78, r: 0.6, color: "#2c1a4d", opacity: 0.6 },
      { cx: 0.82, cy: 0.2, r: 0.4, color: "#ffe1c4", opacity: 0.55 },
      { cx: 0.5, cy: 1.0, r: 0.55, color: "#1b0f33", opacity: 0.55 },
    ],
  },
  {
    id: "big-sur-night",
    stops: ["#243b6b", "#152344", "#070c1c"],
    blobs: [
      { cx: 0.3, cy: 0.2, r: 0.45, color: "#4a6fb8", opacity: 0.4 },
      { cx: 0.75, cy: 0.85, r: 0.55, color: "#030610", opacity: 0.7 },
      { cx: 0.62, cy: 0.42, r: 0.3, color: "#8fa8dd", opacity: 0.22 },
    ],
  },
  {
    id: "graphic-flow",
    stops: ["#ffe7c2", "#f79c7a", "#c2477f"],
    blobs: [
      { cx: 0.18, cy: 0.3, r: 0.45, color: "#fff3dd", opacity: 0.6 },
      { cx: 0.8, cy: 0.78, r: 0.55, color: "#6d2560", opacity: 0.55 },
      { cx: 0.5, cy: 0.55, r: 0.35, color: "#ff8a5c", opacity: 0.4 },
    ],
  },
  {
    id: "graphic-ember",
    stops: ["#4a1d2e", "#8c2f2a", "#1a0a10"],
    blobs: [
      { cx: 0.7, cy: 0.32, r: 0.42, color: "#f2703a", opacity: 0.5 },
      { cx: 0.22, cy: 0.8, r: 0.5, color: "#12060a", opacity: 0.7 },
      { cx: 0.48, cy: 0.55, r: 0.28, color: "#ffb47a", opacity: 0.28 },
    ],
  },
  {
    id: "graphic-tide",
    stops: ["#0f3b46", "#12626e", "#04161c"],
    blobs: [
      { cx: 0.28, cy: 0.35, r: 0.45, color: "#4fd0c4", opacity: 0.35 },
      { cx: 0.82, cy: 0.75, r: 0.5, color: "#02090d", opacity: 0.65 },
      { cx: 0.55, cy: 0.6, r: 0.3, color: "#a9f0e6", opacity: 0.2 },
    ],
  },
];

function svg(paper: Paper, width: number, height: number): string {
  const blur = Math.round(width * 0.06);
  const blobs = paper.blobs
    .map(
      (b) =>
        `<ellipse cx="${b.cx * width}" cy="${b.cy * height}" rx="${b.r * width}" ry="${b.r * height}" fill="${b.color}" opacity="${b.opacity}" filter="url(#soft)"/>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="${paper.stops[0]}"/>
      <stop offset="0.55" stop-color="${paper.stops[1]}"/>
      <stop offset="1" stop-color="${paper.stops[2]}"/>
    </linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="${blur}"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  ${blobs}
</svg>`;
}

async function main() {
  mkdirSync(THUMB, { recursive: true });

  for (const paper of papers) {
    /* Render once large, then downscale, so the blur reads identically
       at every size instead of being recomputed per export. */
    const master = await sharp(Buffer.from(svg(paper, 2560, 1440)))
      .png()
      .toBuffer();

    await sharp(master)
      .resize(5120, 2880, { kernel: "lanczos3" })
      .avif({ quality: 58, effort: 4 })
      .toFile(join(OUT, `${paper.id}.avif`));

    await sharp(master)
      .avif({ quality: 60, effort: 4 })
      .toFile(join(OUT, `${paper.id}@1x.avif`));

    await sharp(master)
      .resize(400, 225)
      .avif({ quality: 62, effort: 4 })
      .toFile(join(THUMB, `${paper.id}.avif`));

    console.log(`  ${paper.id}`);
  }

  writeFileSync(
    join(OUT, "README.md"),
    `# Wallpapers

The files here are generated stand-ins, produced by \`npm run wallpapers\`.
They are abstract gradients in the Big Sur palette, not Apple's artwork.

To use the real Big Sur set, replace each id below with three files and
delete \`scripts/generate-wallpapers.ts\`:

    <id>.avif         2x, 5120 x 2880
    <id>@1x.avif      1x, 2560 x 1440
    thumb/<id>.avif   picker thumbnail, 400 x 225

Ids are defined in \`content/manifest.ts\`:

${papers.map((p) => `- \`${p.id}\``).join("\n")}

Wallpapers shipped with macOS are Apple's work. If you replace these,
keep them out of version control or confirm you have the right to
redistribute them.
`,
  );

  console.log(`\nWrote ${papers.length} wallpapers (2x, 1x and thumbnail) to public/wallpaper`);
}

void main();
