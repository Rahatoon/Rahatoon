import { existsSync } from "node:fs";
import { join } from "node:path";

import type { GalleryItem } from "@/lib/schema";

/* Image dimensions, read from the files themselves at build time.

   The `aspect` field in frontmatter is a layout hint, not a
   measurement: real photography is never exactly 3:2. Reading the file
   gives the browser an exact intrinsic size, which is what keeps
   cumulative layout shift at zero. */

const PUBLIC = join(process.cwd(), "public");

export type Dimensions = { width: number; height: number };

/** Used when a file is missing, so a gap in the media never breaks a page. */
const FALLBACK: Record<string, Dimensions> = {
  landscape: { width: 1600, height: 1000 },
  portrait: { width: 1000, height: 1400 },
  square: { width: 1200, height: 1200 },
};

const cache = new Map<string, Dimensions>();

export async function imageSize(
  src: string,
  aspect: GalleryItem["aspect"] = "landscape",
): Promise<Dimensions> {
  const cached = cache.get(src);
  if (cached) return cached;

  const fallback = FALLBACK[aspect] ?? FALLBACK.landscape!;
  const path = join(PUBLIC, src.replace(/^\//, ""));
  if (!existsSync(path)) return fallback;

  try {
    /* Imported lazily so sharp never reaches a client bundle. */
    const { default: sharp } = await import("sharp");
    const { width, height } = await sharp(path).metadata();
    if (!width || !height) return fallback;
    const size = { width, height };
    cache.set(src, size);
    return size;
  } catch {
    return fallback;
  }
}

/** The image a gallery item shows: the poster for video, the source otherwise. */
export function displaySrc(item: GalleryItem): string {
  return item.type === "video" ? (item.poster ?? item.src) : item.src;
}
