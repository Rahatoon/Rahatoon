import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Placeholder projects reference cover and gallery files that do not exist
 * yet. Checking here lets the page render a labelled placeholder instead of a
 * broken image, and it keeps working unchanged once real files are dropped in.
 */
export function publicAssetExists(src: string): boolean {
  if (!src.startsWith("/")) return false;

  const resolved = path.resolve(PUBLIC_DIR, `.${src}`);
  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    return false;
  }

  return fs.existsSync(resolved) && fs.statSync(resolved).isFile();
}
