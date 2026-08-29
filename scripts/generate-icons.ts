/**
 * Placeholder app icon generator.
 *
 * The real icons live in Raha's Big Sur UI Kit on Figma
 * (file fYkGX9GkpDSzhzcs0CbfLd, node ids in figmanodemap.md). They are
 * raster fills in that file, so the export path is
 * `download_assets(..., defaultFormat: "png", defaultScale: 4)` rather
 * than SVG. Until those exports land in /public/icons, this script
 * writes stand-ins with the correct Big Sur geometry so the dock, the
 * desktop and Finder can be built and measured against real dimensions.
 *
 * Run: npm run icons
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "icons");

/**
 * Apple's icon silhouette is a superellipse, not a rounded rectangle.
 * n = 5 lands close to the Big Sur "continuous corner" shape.
 */
function squircle(cx: number, cy: number, r: number, n = 5, steps = 240): string {
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const x = cx + r * Math.sign(ct) * Math.abs(ct) ** (2 / n);
    const y = cy + r * Math.sign(st) * Math.abs(st) ** (2 / n);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
}

const TILE = squircle(64, 64, 56);

type Icon = {
  name: string;
  /** Big Sur tile gradient, top colour then bottom colour. */
  from: string;
  to: string;
  /** Glyph markup, drawn inside the 128x128 viewBox. */
  glyph: string;
  /** Skip the tile entirely, for document and folder icons. */
  bare?: boolean;
  title: string;
};

const white = (d: string, extra = "") =>
  `<path d="${d}" fill="#fff" ${extra}/>`;

const icons: Icon[] = [
  {
    name: "finder",
    title: "Finder",
    from: "#3ba7f5",
    to: "#1273e6",
    glyph: `
      <path d="${squircle(64, 64, 56)}" fill="#fff" opacity=".95" clip-path="url(#leftHalf)"/>
      <circle cx="48" cy="52" r="3.2" fill="#2b2b2b"/>
      <circle cx="80" cy="52" r="3.2" fill="#2b2b2b"/>
      <path d="M46 78c6 6 30 6 36 0" stroke="#2b2b2b" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  },
  {
    name: "case-studies",
    title: "Case Studies",
    from: "#fdfdfd",
    to: "#e8e8e8",
    glyph: `
      <g transform="translate(64 62)">
        <ellipse cy="-21" rx="9.5" ry="19" fill="#f5c518" transform="rotate(0)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#f2703a" transform="rotate(45)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#e8484c" transform="rotate(90)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#c94bb0" transform="rotate(135)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#5b6ff0" transform="rotate(180)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#3aa6e0" transform="rotate(225)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#4cc07a" transform="rotate(270)"/>
        <ellipse cy="-21" rx="9.5" ry="19" fill="#a8d24a" transform="rotate(315)"/>
        <circle r="7" fill="#fff"/>
      </g>`,
  },
  {
    name: "notes",
    title: "Notes",
    from: "#fff5d0",
    to: "#fbe38a",
    glyph: `
      <path d="M8 30h112v14H8z" fill="#f5c945"/>
      ${white("M34 60h60v4H34zM34 74h60v4H34zM34 88h38v4H34z", 'opacity=".75"')}
      <path d="M34 60h60v4H34zM34 74h60v4H34zM34 88h38v4H34z" fill="#b08a1e" opacity=".55"/>`,
  },
  {
    name: "calendar",
    title: "Calendar",
    from: "#ffffff",
    to: "#f1f1f1",
    glyph: `
      <path d="M8 30h112v16H8z" fill="#e8484c"/>
      <text x="64" y="98" font-family="-apple-system, Helvetica, sans-serif" font-size="52" font-weight="300" text-anchor="middle" fill="#2b2b2b">1</text>`,
  },
  {
    name: "certificates",
    title: "Certificates",
    from: "#f7fbff",
    to: "#dfe9f5",
    glyph: `
      <path d="M40 32h34l16 16v50a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V36a4 4 0 0 1 4-4z" fill="#fff" stroke="#9db4cc" stroke-width="2"/>
      <path d="M74 32v16h16" fill="none" stroke="#9db4cc" stroke-width="2"/>
      <circle cx="66" cy="70" r="13" fill="none" stroke="#1273e6" stroke-width="4"/>
      <path d="M76 80l12 12" stroke="#1273e6" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    name: "mail",
    title: "Mail",
    from: "#4bb8f7",
    to: "#1273e6",
    glyph: `
      <rect x="30" y="44" width="68" height="42" rx="6" fill="#fff"/>
      <path d="M32 48l32 24 32-24" fill="none" stroke="#1273e6" stroke-width="4" stroke-linejoin="round"/>`,
  },
  {
    name: "settings",
    title: "System Settings",
    from: "#9aa0a8",
    to: "#5f666e",
    glyph: `
      <g fill="#fff" transform="translate(64 64)">
        ${Array.from({ length: 12 }, (_, i) => `<rect x="-3.5" y="-34" width="7" height="15" rx="2.5" transform="rotate(${i * 30})"/>`).join("")}
        <circle r="22" fill="#fff"/>
        <circle r="11" fill="#6b727a"/>
      </g>`,
  },
  {
    name: "terminal",
    title: "Terminal",
    from: "#3a3a3c",
    to: "#1c1c1e",
    glyph: `
      <path d="M8 30h112v10H8z" fill="#5a5a5e"/>
      <path d="M34 58l16 14-16 14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58 90h34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    name: "time-machine",
    title: "Time Machine",
    from: "#5aa9d6",
    to: "#2c6f9e",
    glyph: `
      <circle cx="64" cy="64" r="34" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/>
      <circle cx="64" cy="64" r="24" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>
      <circle cx="64" cy="64" r="3.5" fill="#fff"/>
      <path d="M64 46v18l13 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    name: "trash",
    title: "Bin",
    from: "#eef0f2",
    to: "#c9ced4",
    glyph: `
      <path d="M44 44h40l-4 52a6 6 0 0 1-6 5.6H54a6 6 0 0 1-6-5.6z" fill="#fff" opacity=".85" stroke="#8f979f" stroke-width="2"/>
      <path d="M40 40h48v5H40z" fill="#8f979f"/>
      <path d="M56 36h16v4H56z" fill="#8f979f"/>
      <path d="M58 56v34M64 56v34M70 56v34" stroke="#8f979f" stroke-width="2.5" stroke-linecap="round"/>`,
  },
  {
    name: "trash-full",
    title: "Bin, full",
    from: "#eef0f2",
    to: "#c9ced4",
    glyph: `
      <path d="M50 30l9 6 7-9 8 11 9-5" fill="none" stroke="#7fb5e8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 44h40l-4 52a6 6 0 0 1-6 5.6H54a6 6 0 0 1-6-5.6z" fill="#fff" opacity=".85" stroke="#8f979f" stroke-width="2"/>
      <path d="M46 52h36l-2.6 34H48.6z" fill="#9fc9ea"/>
      <path d="M52 60l9 10 7-7 10 12H50z" fill="#6ba8dd"/>
      <path d="M40 40h48v5H40z" fill="#8f979f"/>`,
  },
  {
    name: "safari",
    title: "Safari",
    from: "#e9f4fd",
    to: "#c7e2f7",
    glyph: `
      <circle cx="64" cy="64" r="38" fill="#fff" stroke="#9cc6e8" stroke-width="3"/>
      <path d="M84 44L70 70l-26 14 14-26z" fill="#e8484c"/>
      <path d="M70 70l-26 14 14-26z" fill="#f2f2f2"/>`,
  },
  {
    name: "blank-app",
    title: "Application",
    from: "#f2f3f5",
    to: "#d8dbe0",
    glyph: "",
  },
];

/* Document and folder icons are drawn without an app tile. */
const documents: Icon[] = [
  {
    name: "file-text",
    title: "Text document",
    from: "",
    to: "",
    bare: true,
    glyph: `
      <path d="M30 14h44l24 24v72a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#fff" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M74 14v24h24" fill="#e6eaef" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M38 56h48M38 70h48M38 84h30" stroke="#a6aeb8" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    name: "file-image",
    title: "Image document",
    from: "",
    to: "",
    bare: true,
    glyph: `
      <path d="M30 14h44l24 24v72a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#fff" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M74 14v24h24" fill="#e6eaef" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M34 96l18-22 12 13 10-12 20 21z" fill="#7fb5e8"/>
      <circle cx="46" cy="58" r="6" fill="#f5c945"/>`,
  },
  {
    name: "file-video",
    title: "Video document",
    from: "",
    to: "",
    bare: true,
    glyph: `
      <path d="M30 14h44l24 24v72a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#fff" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M74 14v24h24" fill="#e6eaef" stroke="#b9c0c8" stroke-width="2.5"/>
      <circle cx="62" cy="78" r="22" fill="#5b6ff0"/>
      <path d="M56 68l16 10-16 10z" fill="#fff"/>`,
  },
  {
    name: "file-unknown",
    title: "Document",
    from: "",
    to: "",
    bare: true,
    glyph: `
      <path d="M30 14h44l24 24v72a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z" fill="#fff" stroke="#b9c0c8" stroke-width="2.5"/>
      <path d="M74 14v24h24" fill="#e6eaef" stroke="#b9c0c8" stroke-width="2.5"/>
      <text x="62" y="92" font-family="-apple-system, Helvetica, sans-serif" font-size="42" font-weight="300" text-anchor="middle" fill="#b9c0c8">?</text>`,
  },
];

/** One colour per category folder, so the seven read apart at a glance. */
const folderColours: Record<string, [string, string]> = {
  blue: ["#8fd0f7", "#4aa8e8"],
  indigo: ["#a9a6f0", "#6f6ada"],
  orange: ["#f9c489", "#ef9440"],
  pink: ["#f9a8cd", "#ec5fa0"],
  green: ["#a6dd97", "#5fb44b"],
  yellow: ["#f8de8a", "#e8bd3a"],
  grey: ["#cfd4da", "#9aa2ab"],
};

function tile(icon: Icon): string {
  const body = icon.bare
    ? icon.glyph
    : `<path d="${TILE}" fill="url(#g)" filter="url(#shadow)"/>
      <path d="${TILE}" fill="url(#gloss)" opacity=".5"/>
      <clipPath id="leftHalf"><rect x="0" y="0" width="64" height="128"/></clipPath>
      ${icon.glyph}`;

  const defs = icon.bare
    ? ""
    : `<defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${icon.from}"/>
        <stop offset="1" stop-color="${icon.to}"/>
      </linearGradient>
      <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".35"/>
        <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".22"/>
        <feDropShadow dx="0" dy="8" stdDeviation="7" flood-opacity=".16"/>
      </filter>
    </defs>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${icon.title}">
  <title>${icon.title}</title>
  ${defs}
  ${body}
</svg>
`;
}

function folder(name: string, from: string, to: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="Folder">
  <title>Folder</title>
  <defs>
    <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <linearGradient id="fb" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${from}" stop-opacity=".85"/>
      <stop offset="1" stop-color="${to}" stop-opacity=".85"/>
    </linearGradient>
  </defs>
  <path d="M10 36a6 6 0 0 1 6-6h34l10 10h52a6 6 0 0 1 6 6v8H10z" fill="url(#fb)"/>
  <path d="M10 48h108v50a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="url(#fg)"/>
  <path d="M10 48h108v4H10z" fill="#fff" opacity=".25"/>
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
let count = 0;
for (const icon of [...icons, ...documents]) {
  writeFileSync(join(OUT, `${icon.name}.svg`), tile(icon));
  count++;
}
for (const [name, [from, to]] of Object.entries(folderColours)) {
  writeFileSync(join(OUT, `folder-${name}.svg`), folder(name, from, to));
  count++;
}
writeFileSync(join(OUT, "file-folder.svg"), folder("blue", "#8fd0f7", "#4aa8e8"));
count++;

console.log(`Wrote ${count} placeholder icons to public/icons`);
