/**
 * Placeholder media generator.
 *
 * Walks every project's frontmatter and writes a neutral tile for any
 * referenced image that is not in /public yet, tinted with the folder's
 * identity colour. Existing files are never overwritten, so real
 * photography dropped into /public/media/<slug>/ always wins.
 *
 * Video sources are skipped, their posters are not: an empty poster
 * would leave a hole where the play button should be.
 *
 * Run: npm run media
 */
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";

import { allFolders, allProjects } from "../lib/content";

const PUBLIC = join(process.cwd(), "public");

const FOLDER_TINT: Record<string, [string, string]> = {
  immersive: ["#8f88e0", "#413a8c"],
  coding: ["#7cb8ef", "#28558f"],
  "graphic-design": ["#f4b57c", "#a35a19"],
  fashion: ["#f39ac4", "#9c2d63"],
  experiments: ["#9ad489", "#33702a"],
  events: ["#f3d97e", "#9a7508"],
  concepts: ["#c2c7cd", "#5c6268"],
};

type Size = { width: number; height: number };

const SIZES: Record<string, Size> = {
  landscape: { width: 1600, height: 1000 },
  portrait: { width: 1000, height: 1400 },
  square: { width: 1200, height: 1200 },
  cover: { width: 1920, height: 1200 },
  iteration: { width: 1200, height: 800 },
};

function tile(size: Size, from: string, to: string, label: string): string {
  const { width, height } = size;
  const step = 48;
  const lines = Array.from(
    { length: Math.ceil((width + height) / step) },
    (_, i) =>
      `<line x1="${i * step - height}" y1="0" x2="${i * step}" y2="${height}" />`,
  ).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <g stroke="#ffffff" stroke-opacity="0.07" stroke-width="14">${lines}</g>
  <rect x="${width / 2 - 90}" y="${height / 2 - 90}" width="180" height="180" rx="28" fill="#ffffff" fill-opacity="0.14"/>
  <path d="M${width / 2 - 46} ${height / 2 + 34} L${width / 2 - 8} ${height / 2 - 14} L${width / 2 + 16} ${height / 2 + 12} L${width / 2 + 34} ${height / 2 - 6} L${width / 2 + 46} ${height / 2 + 34} Z" fill="#ffffff" fill-opacity="0.5"/>
  <circle cx="${width / 2 + 30}" cy="${height / 2 - 40}" r="14" fill="#ffffff" fill-opacity="0.5"/>
  <title>${label}</title>
</svg>`;
}

async function write(path: string, size: Size, folder: string, label: string) {
  const target = join(PUBLIC, path.replace(/^\//, ""));
  if (existsSync(target)) return false;
  mkdirSync(dirname(target), { recursive: true });
  const [from, to] = FOLDER_TINT[folder] ?? ["#c2c7cd", "#5c6268"];
  await sharp(Buffer.from(tile(size, from!, to!, label)))
    .avif({ quality: 55, effort: 4 })
    .toFile(target);
  return true;
}

async function main() {
  let written = 0;
  let skippedVideo = 0;

  for (const project of allProjects) {
    const folder = project.folder;

    if (await write(project.cover.src, SIZES.cover!, folder, `${project.title} cover`)) {
      written++;
    }

    for (const [index, item] of project.gallery.entries()) {
      const size = SIZES[item.aspect ?? "landscape"] ?? SIZES.landscape!;
      if (item.type === "video") {
        skippedVideo++;
        if (item.poster && (await write(item.poster, size, folder, `${project.title} video poster`))) {
          written++;
        }
        continue;
      }
      if (await write(item.src, size, folder, `${project.title} image ${index + 1}`)) {
        written++;
      }
    }

    for (const [index, iteration] of project.iterations.entries()) {
      if (
        iteration.image &&
        (await write(iteration.image, SIZES.iteration!, folder, `${project.title} iteration ${index + 1}`))
      ) {
        written++;
      }
    }
  }

  console.log(`\nWrote ${written} placeholder images across ${allProjects.length} projects.`);
  if (skippedVideo > 0) {
    console.log(`Skipped ${skippedVideo} video source(s): drop the real .mp4 files in /public/media/<slug>/.`);
  }
  console.log(`Folder tints: ${allFolders.map((f) => f.id).join(", ")}\n`);
}

void main();
