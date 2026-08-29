import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

import { folders, projectOrder, wallpapers } from "@/content/manifest";
import { siteConfig } from "@/content/site.config";
import {
  certificatesFileSchema,
  cvSchema,
  folderMetaSchema,
  noteSchema,
  projectSchema,
  siteConfigSchema,
  wallpaperSchema,
  type Certificate,
  type CV,
  type Folder,
  type FolderMeta,
  type Note,
  type Project,
  type SiteConfig,
  type Wallpaper,
} from "@/lib/schema";

/* ==================================================================
   Content loader. Server side only: it reads from disk.

   Everything is parsed and validated once, at module load, so an
   invalid file fails the build rather than a request.
   ================================================================== */

const CONTENT = join(process.cwd(), "content");
const PROJECT_DIR = join(CONTENT, "projects");
const NOTE_DIR = join(CONTENT, "notes");

export class ContentError extends Error {
  constructor(
    readonly file: string,
    readonly issues: string[],
  ) {
    super(`${file}\n  ${issues.join("\n  ")}`);
    this.name = "ContentError";
  }
}

const errors: ContentError[] = [];

function collect<T>(file: string, parse: () => T): T | undefined {
  try {
    return parse();
  } catch (error) {
    const issues =
      error !== null && typeof error === "object" && "issues" in error
        ? (error.issues as { path: (string | number)[]; message: string }[]).map(
            (issue) =>
              `${issue.path.length > 0 ? issue.path.join(".") : "(root)"}: ${issue.message}`,
          )
        : [String(error)];
    errors.push(new ContentError(file, issues));
    return undefined;
  }
}

/* ---------- Projects ---------- */

/** Body text of each project, keyed by slug, for the static routes. */
const projectBodies = new Map<string, string>();

function loadProjects(): Project[] {
  const files = existsSync(PROJECT_DIR)
    ? readdirSync(PROJECT_DIR).filter((f) => f.endsWith(".mdx"))
    : [];

  const bySlug = new Map<string, Project>();
  /* Slugs whose file exists but failed to parse. Without this, a bad
     file is reported twice: once for the real problem, and once as a
     "file does not exist" that sends you looking for the wrong thing. */
  const rejected = new Set<string>();

  for (const file of files) {
    const raw = readFileSync(join(PROJECT_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const parsed = collect(`content/projects/${file}`, () =>
      projectSchema.parse(data),
    );
    if (!parsed) {
      rejected.add(file.replace(/\.mdx$/, ""));
      continue;
    }

    const expected = file.replace(/\.mdx$/, "");
    if (parsed.slug !== expected) {
      rejected.add(expected);
      errors.push(
        new ContentError(`content/projects/${file}`, [
          `slug "${parsed.slug}" does not match the filename "${expected}.mdx"`,
        ]),
      );
      continue;
    }

    bySlug.set(parsed.slug, parsed);
    projectBodies.set(parsed.slug, content.trim());
  }

  /* The manifest is the single source of order, and it has to agree
     with what is actually on disk in both directions. */
  const listed = new Set<string>(projectOrder);
  for (const slug of projectOrder) {
    if (!bySlug.has(slug) && !rejected.has(slug)) {
      errors.push(
        new ContentError("content/manifest.ts", [
          `projectOrder lists "${slug}" but content/projects/${slug}.mdx does not exist`,
        ]),
      );
    }
  }
  for (const slug of bySlug.keys()) {
    if (!listed.has(slug)) {
      errors.push(
        new ContentError("content/manifest.ts", [
          `content/projects/${slug}.mdx exists but "${slug}" is not in projectOrder`,
        ]),
      );
    }
  }

  return projectOrder
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Project => p !== undefined);
}

/* ---------- Notes ---------- */

function loadNotes(): (Note & { body: string })[] {
  const entries: { file: string; path: string }[] = [
    { file: "content/about.mdx", path: join(CONTENT, "about.mdx") },
  ];

  if (existsSync(NOTE_DIR)) {
    for (const file of readdirSync(NOTE_DIR).filter((f) => f.endsWith(".mdx"))) {
      entries.push({ file: `content/notes/${file}`, path: join(NOTE_DIR, file) });
    }
  }

  const notes: (Note & { body: string })[] = [];
  for (const entry of entries) {
    if (!existsSync(entry.path)) continue;
    const { data, content } = matter(readFileSync(entry.path, "utf8"));
    const parsed = collect(entry.file, () => noteSchema.parse(data));
    if (parsed) notes.push({ ...parsed, body: content.trim() });
  }

  return notes.sort((a, b) => a.order - b.order);
}

/* ---------- Everything else ---------- */

function loadCertificates(): Certificate[] {
  const path = join(CONTENT, "certificates", "certificates.json");
  if (!existsSync(path)) return [];
  const parsed = collect("content/certificates/certificates.json", () =>
    certificatesFileSchema.parse(JSON.parse(readFileSync(path, "utf8"))),
  );
  return parsed ?? [];
}

function loadCV(): CV | undefined {
  const path = join(CONTENT, "cv.json");
  if (!existsSync(path)) return undefined;
  return collect("content/cv.json", () =>
    cvSchema.parse(JSON.parse(readFileSync(path, "utf8"))),
  );
}

function loadFolders(): FolderMeta[] {
  const parsed = collect("content/manifest.ts (folders)", () =>
    folderMetaSchema.array().parse(folders),
  );
  return (parsed ?? []).sort((a, b) => a.order - b.order);
}

function loadWallpapers(): Wallpaper[] {
  return (
    collect("content/manifest.ts (wallpapers)", () =>
      wallpaperSchema.array().parse(wallpapers),
    ) ?? []
  );
}

function loadSiteConfig(): SiteConfig {
  const parsed = collect("content/site.config.ts", () =>
    siteConfigSchema.parse(siteConfig),
  );
  return parsed ?? siteConfig;
}

/* ---------- Public surface ---------- */

export const allProjects = loadProjects();
export const allNotes = loadNotes();
export const allCertificates = loadCertificates();
export const allFolders = loadFolders();
export const allWallpapers = loadWallpapers();
export const config = loadSiteConfig();
export const cv = loadCV();

/** Populated by the loaders above; read after they have run. */
export const contentErrors: readonly ContentError[] = errors;

export function getProject(slug: string): Project | undefined {
  return allProjects.find((p) => p.slug === slug);
}

export function getProjectBody(slug: string): string {
  return projectBodies.get(slug) ?? "";
}

export function getProjectsByFolder(folder: Folder): Project[] {
  return allProjects.filter((p) => p.folder === folder);
}

export function getHeroProjects(): Project[] {
  return allProjects.filter((p) => p.isHero);
}

export function getFolder(id: Folder): FolderMeta | undefined {
  return allFolders.find((f) => f.id === id);
}

export function getNote(id: string): (Note & { body: string }) | undefined {
  return allNotes.find((n) => n.id === id);
}

export function getCertificate(id: string): Certificate | undefined {
  return allCertificates.find((c) => c.id === id);
}
