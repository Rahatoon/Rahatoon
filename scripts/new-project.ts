/**
 * Scaffold one new project.
 *
 * Adding a project is meant to be two edits: an MDX file and a manifest
 * line. This writes the first and tells you exactly where to make the
 * second. It refuses to overwrite an existing file.
 *
 *   npm run new:project -- <slug> --folder <folder> [--title "Title"] [--hero]
 *
 * Example:
 *   npm run new:project -- mirror-room --folder immersive --title "Mirror Room"
 */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dump } from "js-yaml";

import { folderIds, type Folder } from "../lib/schema";

const HEADINGS: [string, string][] = [
  ["The brief", "TODO: what was asked for, and by whom."],
  ["Research", "TODO: what you looked at before you started making."],
  ["What I tried that did not work", "TODO: the dead end, and what it taught you."],
  ["What I built", "TODO: the thing itself, described plainly."],
  ["How it works", "TODO: the mechanism, for someone who wants the detail."],
  ["Result", "TODO: what happened when it met an audience."],
  ["What I would do differently", "TODO: the honest answer."],
];

function fail(message: string): never {
  console.error(`\n  ${message}\n`);
  console.error("  Usage: npm run new:project -- <slug> --folder <folder> [--title \"Title\"] [--hero]");
  console.error(`  Folders: ${folderIds.join(", ")}\n`);
  process.exit(1);
}

const argv = process.argv.slice(2);
const slug = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--folder" && argv[argv.indexOf(a) - 1] !== "--title");
if (!slug) fail("No slug given.");
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(`"${slug}" is not lowercase kebab-case.`);

const folderArg = argv[argv.indexOf("--folder") + 1];
if (!argv.includes("--folder") || !folderArg) fail("No --folder given.");
if (!folderIds.includes(folderArg as Folder)) fail(`"${folderArg}" is not one of: ${folderIds.join(", ")}`);
const folder = folderArg as Folder;

const titleArg = argv.includes("--title") ? argv[argv.indexOf("--title") + 1] : undefined;
const title =
  titleArg ??
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const target = join(process.cwd(), "content", "projects", `${slug}.mdx`);
if (existsSync(target)) fail(`content/projects/${slug}.mdx already exists.`);

const frontmatter = {
  slug,
  title,
  subtitle: "TODO: one line that says what this is, not what it is about",
  folder,
  isHero: argv.includes("--hero"),
  year: new Date().getFullYear(),
  status: "concept",
  role: "TODO: your role",
  team: "TODO: who else worked on this",
  contribution: "TODO: what you did, stated separately from what the team did",
  duration: "TODO: how long it took",
  context: "TODO: the brief, the course or the client this answered",
  tools: ["TODO: tool"],
  outcomes: ["TODO: what happened when it met an audience"],
  cover: {
    src: `/media/${slug}/cover.avif`,
    alt: `TODO: describe the cover image for ${title}`,
  },
  gallery: [],
  iterations: [],
};

const front = dump(frontmatter, {
  lineWidth: -1,
  quotingType: '"',
  forceQuotes: true,
  noRefs: true,
}).trimEnd();

const body = HEADINGS.map(([heading, todo]) => `## ${heading}\n\n${todo}`).join("\n\n");

writeFileSync(target, `---\n${front}\n---\n\n${body}\n`);

console.log(`\n  Wrote content/projects/${slug}.mdx`);
console.log(`\n  Two things left:`);
console.log(`    1. Add "${slug}" to projectOrder in content/manifest.ts.`);
console.log(`    2. Put the media in public/media/${slug}/, or run npm run media for stand-ins.`);
console.log(`\n  Then npm run validate.\n`);
