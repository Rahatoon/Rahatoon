/**
 * Draws a placeholder plate for every project cover and gallery slot, so the
 * portfolio can be viewed end to end before the real photography exists.
 *
 * These are deliberately obvious: a flat gradient, the project title, and the
 * word "placeholder". Nothing here should survive into the finished site.
 * Delete public/projects and re-run once real images are in.
 *
 *   node scripts/generate-placeholders.mjs
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import sharp from "sharp";

const PROJECTS = "content/projects";
const OUT = "public/projects";

/** Stable hue per slug, so a project keeps its colour between runs. */
function hue(seed) {
  let h = 2166136261;
  for (const ch of seed) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 360;
}

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function plate({ width, height, title, label, h }) {
  const a = `hsl(${h}, 42%, 72%)`;
  const b = `hsl(${(h + 40) % 360}, 38%, 52%)`;
  const c = `hsl(${(h + 200) % 360}, 30%, 88%)`;
  const titleSize = Math.round(width / 16);
  const labelSize = Math.round(width / 46);

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="1" stop-color="${b}"/>
    </linearGradient>
    <radialGradient id="bloom" cx="0.7" cy="0.25" r="0.6">
      <stop offset="0" stop-color="${c}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${c}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <rect width="${width}" height="${height}" fill="url(#bloom)"/>
  <rect x="${width * 0.06}" y="${height * 0.1}" width="${width * 0.88}" height="${height * 0.8}"
        fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="2" stroke-dasharray="10 8" rx="10"/>
  <text x="50%" y="49%" text-anchor="middle" font-family="sans-serif"
        font-size="${titleSize}" font-weight="700" fill="rgba(20,26,38,0.86)">${escape(title)}</text>
  <text x="50%" y="59%" text-anchor="middle" font-family="sans-serif"
        font-size="${labelSize}" letter-spacing="3" fill="rgba(20,26,38,0.6)">${escape(label.toUpperCase())}</text>
</svg>`);
}

let written = 0;

for (const file of fs.readdirSync(PROJECTS).filter((f) => f.endsWith(".mdx"))) {
  const { data } = matter(fs.readFileSync(path.join(PROJECTS, file), "utf8"));
  const slug = data.slug;
  const dir = path.join(OUT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const h = hue(slug);

  const plates = [
    { src: data.cover.src, width: 1440, height: 810, label: "placeholder cover", shift: 0 },
    ...data.gallery.map((item, i) => ({
      src: item.src,
      width: 1200,
      height: 675,
      label: `placeholder ${i + 1}`,
      shift: (i + 1) * 26,
    })),
  ];

  for (const p of plates) {
    const out = path.join("public", p.src.replace(/^\//, ""));
    await sharp(
      plate({
        width: p.width,
        height: p.height,
        title: data.title,
        label: p.label,
        h: (h + p.shift) % 360,
      }),
    )
      .jpeg({ quality: 68, progressive: true })
      .toFile(out);
    written++;
  }
}

console.log(`wrote ${written} placeholder plates into ${OUT}`);
