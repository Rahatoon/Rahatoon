import { z } from "zod";

export const FOLDERS = [
  "immersive",
  "coding",
  "brand",
  "fashion",
  "experiments",
  "concepts",
] as const;

export const folderSchema = z.enum(FOLDERS);

export type Folder = z.infer<typeof folderSchema>;

export const FOLDER_LABELS: Record<Folder, string> = {
  immersive: "Immersive & Interactive",
  coding: "Creative Coding",
  brand: "Brand & Graphic Design",
  fashion: "Fashion & Performance",
  experiments: "Experiments & DIY",
  concepts: "Concepts & Unbuilt",
};

export const statusSchema = z.enum(["shipped", "exhibited", "concept", "ongoing"]);

export type Status = z.infer<typeof statusSchema>;

export const iterationOutcomeSchema = z.enum(["kept", "abandoned", "rebuilt"]);

export const mediaAssetSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1, "alt text is required and must be real, not a placeholder"),
});

export const galleryItemSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string(),
  type: z.enum(["image", "video"]),
});

export const iterationSchema = z.object({
  label: z.string().min(1),
  date: z.string().min(1),
  image: z.string().optional(),
  note: z.string().min(1),
  outcome: iterationOutcomeSchema,
});

export const linkSchema = z.object({
  label: z.string().min(1),
  url: z.string().min(1),
});

export const projectFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  folder: folderSchema,
  secondaryFolders: z.array(folderSchema).optional(),
  isHero: z.boolean(),
  year: z.number().int(),
  yearEnd: z.number().int().optional(),
  status: statusSchema,

  role: z.string().min(1),
  team: z.string().min(1),
  contribution: z.string().min(1),
  duration: z.string().min(1),
  context: z.string().min(1),
  tools: z.array(z.string().min(1)).min(1),
  client: z.string().optional(),
  collaborators: z.array(z.string()).optional(),

  outcomes: z.array(z.string().min(1)).min(1),
  links: z.array(linkSchema).optional(),

  cover: mediaAssetSchema,
  gallery: z.array(galleryItemSchema),

  iterations: z.array(iterationSchema),
});

export type ProjectFrontmatter = z.infer<typeof projectFrontmatterSchema>;

export type Project = ProjectFrontmatter & {
  /** Raw MDX body, used for search and excerpting. */
  body: string;
  /** The same body compiled to HTML, for the Case Study window in the shell. */
  bodyHtml: string;
};
