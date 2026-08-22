import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import {
  FOLDERS,
  FOLDER_LABELS,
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
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "about.mdx"), "utf8");
  return compileBody(matter(raw).content.trim());
}
