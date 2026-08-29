/**
 * The Apple attribution has to appear in three places, and the spec is
 * specific about the wording. Three hand-maintained copies drift, so this
 * asserts they are all present and identical to the one in site.config.ts.
 *
 *   node scripts/check-credits.mjs
 */
import fs from "node:fs";

const config = fs.readFileSync("content/site.config.ts", "utf8");
const match = config.match(/APPLE_ATTRIBUTION\s*=\s*([\s\S]*?);\n/);
if (!match) {
  console.error("content/site.config.ts: APPLE_ATTRIBUTION not found.");
  process.exit(1);
}
// Join the concatenated string literals back into the sentence itself.
const attribution = [...match[1].matchAll(/"([^"]*)"/g)].map((m) => m[1]).join("");

/** Collapses wrapping, so a line break in an MDX file is not a mismatch. */
const flat = (text) => text.replace(/\s+/g, " ").trim();
const needle = flat(attribution);

const PLACES = [
  ["CREDITS.md", "CREDITS.md"],
  ["content/notes/06-credits.mdx", "the Notes app's Credits note"],
];

let failures = 0;
for (const [file, label] of PLACES) {
  if (!fs.existsSync(file)) {
    console.error(`FAIL  ${label}: ${file} does not exist`);
    failures++;
    continue;
  }
  if (!flat(fs.readFileSync(file, "utf8")).includes(needle)) {
    console.error(`FAIL  ${label}: the attribution is missing or reworded`);
    failures++;
  } else {
    console.log(`PASS  ${label}`);
  }
}

// About This Mac is a component, and reads the constant directly rather than
// repeating the words, so its check is that it still imports it.
const ABOUT = "components/apps/AboutThisMac.tsx";
if (fs.existsSync(ABOUT)) {
  if (fs.readFileSync(ABOUT, "utf8").includes("APPLE_ATTRIBUTION")) {
    console.log("PASS  About This Mac");
  } else {
    console.error("FAIL  About This Mac: does not use APPLE_ATTRIBUTION");
    failures++;
  }
} else {
  console.log("SKIP  About This Mac (not built yet)");
}

process.exit(failures === 0 ? 0 : 1);
