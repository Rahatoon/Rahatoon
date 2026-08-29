import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import { z } from "zod";
import {
  FOLDERS,
  FOLDER_LABELS,
  certificateSchema,
  type Certificate,
  type Folder,
  type Project,
  projectFrontmatterSchema,
} from "@/lib/schema";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

/**
 * Case study bodies are rendered in two places: the standalone /work/[slug]
 * route, and the Case Study window inside the OS shell. The window lives in a
 * client component and cannot import the MDX module, so the body is compiled
 * to HTML here at build time and both places read from the same .mdx file.
 */
function compileBody(markdown: string): string {
  return String(remark().use(html, { sanitize: false }).processSync(markdown));
}

function loadProjects(): Project[] {
  const files = fs
    .readdirSync(PROJECTS_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .sort();

  const errors: string[] = [];
  const projects: Project[] = [];

  for (const file of files) {
    const filePath = path.join(PROJECTS_DIR, file);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);

    const result = projectFrontmatterSchema.safeParse(data);

    if (!result.success) {
      const issues = result.error.issues
        .map((issue) => `    - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
        .join("\n");
      errors.push(`${file}:\n${issues}`);
      continue;
    }

    const expectedSlug = file.replace(/\.mdx$/, "");
    if (result.data.slug !== expectedSlug) {
      errors.push(
        `${file}:\n    - slug: frontmatter slug "${result.data.slug}" must match filename "${expectedSlug}"`,
      );
      continue;
    }

    const body = content.trim();
    projects.push({ ...result.data, body, bodyHtml: compileBody(body) });
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid project frontmatter in ${errors.length} file(s):\n\n${errors.join("\n\n")}`,
    );
  }

  return projects;
}

const ALL_PROJECTS = loadProjects();

export function getAllProjects(): Project[] {
  return ALL_PROJECTS;
}

export function getProjectBySlug(slug: string): Project | undefined {
  return ALL_PROJECTS.find((project) => project.slug === slug);
}

export function getProjectsByFolder(folder: Folder): Project[] {
  return ALL_PROJECTS.filter(
    (project) =>
      project.folder === folder || project.secondaryFolders?.includes(folder),
  );
}

export function getHeroProjects(): Project[] {
  return ALL_PROJECTS.filter((project) => project.isHero);
}

export function getAllSlugs(): string[] {
  return ALL_PROJECTS.map((project) => project.slug);
}

export const FOLDER_ORDER: readonly Folder[] = FOLDERS;

export { FOLDER_LABELS };

/** content/about.mdx, compiled for the Notes app. */
export function getAboutHtml(): string {
  return getNotes()[0]?.bodyHtml ?? "";
}

export type Note = {
  slug: string;
  title: string;
  order: number;
  bodyHtml: string;
  /** Plain text, for the note list's preview line and for search. */
  excerpt: string;
};

/**
 * The Notes app's contents, one file per note, ordered by the `order` field so
 * renaming a file cannot reshuffle the list.
 */
export function getNotes(): Note[] {
  const dir = path.join(process.cwd(), "content", "notes");
  const notes = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const parsed = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      const data = parsed.data as { title?: unknown; order?: unknown };
      if (typeof data.title !== "string" || typeof data.order !== "number") {
        throw new Error(
          `content/notes/${file}: needs a string "title" and a number "order".`,
        );
      }
      const body = parsed.content.trim();
      return {
        slug: file.replace(/^\d+-/, "").replace(/\.mdx$/, ""),
        title: data.title,
        order: data.order,
        bodyHtml: compileBody(body),
        excerpt: body.replace(/[#*`>_\-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120),
      };
    });

  return notes.sort((a, b) => a.order - b.order);
}

/** Certificates, newest first. Validated the same way projects are. */
export function getCertificates(): Certificate[] {
  const file = path.join(process.cwd(), "content", "certificates", "certificates.json");
  const parsed = z.array(certificateSchema).safeParse(JSON.parse(fs.readFileSync(file, "utf8")));

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  [${issue.path.join(".")}] ${issue.message}`)
      .join("\n");
    throw new Error(`content/certificates/certificates.json is invalid:\n${issues}`);
  }

  const ids = new Set<string>();
  for (const certificate of parsed.data) {
    if (ids.has(certificate.id)) {
      throw new Error(`Duplicate certificate id: ${certificate.id}`);
    }
    ids.add(certificate.id);
  }

  return parsed.data.sort((a, b) => b.issuedDate.localeCompare(a.issuedDate));
}
