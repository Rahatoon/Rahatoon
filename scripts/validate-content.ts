/**
 * Build-time content validation.
 *
 * Runs as `prebuild`, so `npm run build` cannot ship a project whose
 * frontmatter is wrong, whose slug does not match its filename, or
 * whose manifest entry has no file behind it.
 *
 * Errors fail the build. Warnings are printed and do not, because they
 * cover things that are legitimately unfinished during scaffolding
 * (unwritten TODO values, project media that has not been shot yet).
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

import {
  allCertificates,
  allFolders,
  allNotes,
  allProjects,
  allWallpapers,
  config,
  contentErrors,
  cv,
} from "../lib/content";

const PUBLIC = join(process.cwd(), "public");

const errors: string[] = [...contentErrors.map((e) => e.message)];
const warnings: string[] = [];

const asset = (p: string) => join(PUBLIC, p.replace(/^\//, ""));

/* ---------- Chrome assets must exist. A missing icon is a hole in
     the interface, not an unfinished sentence. ---------- */

for (const item of config.dock) {
  if (item.kind === "divider") continue;
  if (!existsSync(asset(item.icon))) {
    errors.push(`content/site.config.ts: dock icon not found at public${item.icon}`);
  }
  if (item.kind === "trash" && !existsSync(asset(item.iconFull))) {
    errors.push(`content/site.config.ts: dock icon not found at public${item.iconFull}`);
  }
}

for (const social of config.socials) {
  if (!existsSync(asset(social.icon))) {
    errors.push(`content/site.config.ts: social icon not found at public${social.icon}`);
  }
}

for (const folder of allFolders) {
  if (!existsSync(asset(folder.icon))) {
    errors.push(`content/manifest.ts: folder icon not found at public${folder.icon}`);
  }
}

for (const wallpaper of allWallpapers) {
  for (const path of [wallpaper.src, wallpaper.thumbnail]) {
    if (!existsSync(asset(path))) {
      errors.push(`content/manifest.ts: wallpaper not found at public${path}`);
    }
  }
}

if (!allWallpapers.some((w) => w.src === config.defaults.wallpaper)) {
  errors.push(
    `content/site.config.ts: defaults.wallpaper "${config.defaults.wallpaper}" is not one of the wallpapers in the manifest`,
  );
}

/* ---------- Spec section 2: no em dashes in user-facing copy.
     The schema covers frontmatter; this covers MDX bodies. ---------- */

const EM_DASH = /[—–]/;

for (const note of allNotes) {
  if (EM_DASH.test(note.body)) {
    errors.push(
      `content note "${note.id}": body contains an em dash or en dash. Use a comma, a colon or parentheses instead.`,
    );
  }
}

/* ---------- Project media. Warnings: the photography is Raha's to
     add, and an empty gallery renders nothing rather than breaking. ---------- */

let missingMedia = 0;
for (const project of allProjects) {
  const paths = [
    project.cover.src,
    ...project.gallery.flatMap((g) => [g.src, ...(g.poster ? [g.poster] : [])]),
    ...project.iterations.flatMap((i) => (i.image ? [i.image] : [])),
  ];
  for (const path of paths) {
    if (!existsSync(asset(path))) missingMedia++;
  }
}
if (missingMedia > 0) {
  warnings.push(
    `${missingMedia} project media files referenced in frontmatter are not in /public yet. Run \`npm run media\` for stand-ins, or drop the real files in /public/media/<slug>/.`,
  );
}

for (const certificate of allCertificates) {
  for (const path of [certificate.file, certificate.thumbnail]) {
    if (path && !existsSync(asset(path))) {
      warnings.push(`certificate "${certificate.id}": no file at public${path}`);
    }
  }
}

/* ---------- Unfinished placeholder values ---------- */

const todoUrls: string[] = [];
for (const social of config.socials) {
  if (social.url.includes("TODO")) todoUrls.push(`socials.${social.id}: ${social.url}`);
}
for (const item of config.dock) {
  if (item.kind === "link" && item.url.includes("TODO")) {
    todoUrls.push(`dock.${item.id}: ${item.url}`);
  }
}
if (todoUrls.length > 0) {
  warnings.push(
    `${todoUrls.length} link(s) still carry a TODO handle. Every social icon must reach the platform it depicts before launch:\n    ${todoUrls.join("\n    ")}`,
  );
}

if (config.email.includes("TODO") || cv?.email.includes("TODO")) {
  warnings.push("The contact address is still a placeholder in site.config.ts and cv.json.");
}

const todoCount = allProjects.reduce((total, project) => {
  const json = JSON.stringify(project);
  return total + (json.match(/TODO/g)?.length ?? 0);
}, 0);
if (todoCount > 0) {
  warnings.push(`${todoCount} TODO values across ${allProjects.length} project files.`);
}

/* ---------- Report ---------- */

const heroesByFolder = new Map<string, number>();
for (const project of allProjects) {
  if (project.isHero) {
    heroesByFolder.set(project.folder, (heroesByFolder.get(project.folder) ?? 0) + 1);
  }
}
for (const folder of allFolders) {
  if (!heroesByFolder.has(folder.id)) {
    warnings.push(`folder "${folder.id}" has no hero project, so nothing from it reaches the desktop.`);
  }
}

console.log("");
console.log("  Content validation");
console.log("  " + "-".repeat(46));
console.log(`  projects      ${allProjects.length}`);
console.log(`  folders       ${allFolders.length}`);
console.log(`  heroes        ${allProjects.filter((p) => p.isHero).length}`);
console.log(`  notes         ${allNotes.length}`);
console.log(`  certificates  ${allCertificates.length}`);
console.log(`  wallpapers    ${allWallpapers.length}`);
console.log(`  cv            ${cv ? "loaded" : "missing"}`);
console.log("");

if (warnings.length > 0) {
  console.log(`  ${warnings.length} warning(s):`);
  for (const warning of warnings) console.log(`  ! ${warning}`);
  console.log("");
}

if (errors.length > 0) {
  console.error(`  ${errors.length} error(s):`);
  for (const error of errors) console.error(`  x ${error}`);
  console.error("");
  console.error("  Content validation failed. The build stops here.");
  process.exit(1);
}

console.log("  Content valid.");
console.log("");
