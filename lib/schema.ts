import { z } from "zod";

/* ==================================================================
   Content schema.

   Everything the site renders is validated here at build time. An
   invalid frontmatter field fails `npm run build` rather than shipping
   a broken window, so adding a project stays a text-file edit with a
   safety net rather than a text-file edit and a prayer.
   ================================================================== */

/* ---------- Shared primitives ---------- */

/**
 * Hard constraint, spec section 2: no em dashes in any user-facing copy,
 * placeholder text included. Enforced rather than remembered.
 */
const EM_DASH = /[—–]/;

export const prose = (label: string) =>
  z
    .string()
    .min(1, `${label} must not be empty`)
    .refine((value) => !EM_DASH.test(value), {
      message: `${label} contains an em dash or en dash. Use a comma, a colon or parentheses instead.`,
    });

/** Alt text must describe the image. Never empty, never the word "image". */
export const altText = prose("alt text").refine(
  (value) => !/^(image|photo|picture|img|screenshot)$/i.test(value.trim()),
  { message: 'alt text must describe the image, not just say "image"' },
);

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase kebab-case");

const publicPath = z
  .string()
  .startsWith("/", "asset paths are absolute from /public");

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "date must be YYYY-MM");

/* ---------- Folders ---------- */

export const folderIds = [
  "immersive",
  "coding",
  "graphic-design",
  "fashion",
  "experiments",
  "events",
  "concepts",
] as const;

export const folderSchema = z.enum(folderIds);
export type Folder = z.infer<typeof folderSchema>;

export const statusSchema = z.enum([
  "shipped",
  "exhibited",
  "concept",
  "ongoing",
]);
export type ProjectStatus = z.infer<typeof statusSchema>;

/* ---------- Gallery ---------- */

export const galleryItemSchema = z
  .object({
    src: publicPath,
    alt: altText,
    caption: prose("caption"),
    type: z.enum(["image", "video"]),
    aspect: z.enum(["portrait", "landscape", "square"]).optional(),
    /** span 2 breaks the item out to full width wherever it falls. */
    span: z.union([z.literal(1), z.literal(2)]).optional(),
    /** Video thumbnail, required for video items. */
    poster: publicPath.optional(),
  })
  .strict()
  .refine((item) => item.type !== "video" || item.poster !== undefined, {
    message: "video gallery items need a poster",
    path: ["poster"],
  });

export type GalleryItem = z.infer<typeof galleryItemSchema>;

/* ---------- Iterations, the Time Machine timeline ---------- */

export const iterationSchema = z
  .object({
    label: prose("iteration label"),
    date: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, {
        message: "iteration date must be YYYY-MM or YYYY-MM-DD",
      }),
    image: publicPath.optional(),
    note: prose("iteration note"),
    outcome: z.enum(["kept", "abandoned", "rebuilt"]),
  })
  .strict();

export type Iteration = z.infer<typeof iterationSchema>;

/* ---------- Project ---------- */

export const linkSchema = z
  .object({ label: prose("link label"), url: z.string().url() })
  .strict();

export const projectSchema = z
  .object({
    slug,
    title: prose("title"),
    subtitle: prose("subtitle"),
    folder: folderSchema,
    isHero: z.boolean(),
    year: z.number().int().min(2010).max(2100),
    yearEnd: z.number().int().min(2010).max(2100).optional(),
    status: statusSchema,

    /* The Get Info panel. Role and contribution are separate on purpose:
       assessors need to see what she did, not what the team did. */
    role: prose("role"),
    team: prose("team"),
    contribution: prose("contribution"),
    duration: prose("duration"),
    context: prose("context"),
    tools: z.array(prose("tool")).min(1, "list at least one tool"),
    client: prose("client").optional(),
    collaborators: z.array(prose("collaborator")).optional(),

    outcomes: z.array(prose("outcome")),
    links: z.array(linkSchema).optional(),

    cover: z.object({ src: publicPath, alt: altText }).strict(),

    /** Variable length, 0 to 24. The grid adapts to the count. */
    gallery: z.array(galleryItemSchema).max(24),
    iterations: z.array(iterationSchema),

    /** Dates that should surface in the Calendar app. */
    events: z
      .array(
        z
          .object({
            date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "event date must be YYYY-MM-DD"),
            label: prose("event label"),
          })
          .strict(),
      )
      .optional(),
  })
  .strict()
  .refine((p) => p.yearEnd === undefined || p.yearEnd >= p.year, {
    message: "yearEnd must not be before year",
    path: ["yearEnd"],
  });

export type Project = z.infer<typeof projectSchema>;

/* ---------- Certificates ---------- */

export const certificateSchema = z
  .object({
    id: slug,
    title: prose("certificate title"),
    issuer: prose("issuer"),
    issuedDate: yearMonth,
    expiryDate: yearMonth.optional(),
    credentialId: z.string().min(1).optional(),
    verifyUrl: z.string().url().optional(),
    category: z.enum([
      "design",
      "technical",
      "language",
      "workshop",
      "education",
      "other",
    ]),
    /** PDF or image under /public/certificates. */
    file: publicPath.optional(),
    thumbnail: publicPath.optional(),
    description: prose("certificate description").optional(),
  })
  .strict();

export type Certificate = z.infer<typeof certificateSchema>;
export const certificatesFileSchema = z.array(certificateSchema);

/* ---------- Notes (the Notes app / About section) ---------- */

export const noteSchema = z
  .object({
    id: slug,
    title: prose("note title"),
    /** Sort order in the note list, lowest first. */
    order: z.number().int(),
    updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "note date must be YYYY-MM-DD"),
    preview: prose("note preview"),
  })
  .strict();

export type Note = z.infer<typeof noteSchema>;

/* ---------- CV ---------- */

export const cvEntrySchema = z
  .object({
    title: prose("CV entry title"),
    organisation: prose("organisation"),
    location: prose("location").optional(),
    start: z.string().min(4),
    end: z.string().min(3),
    description: prose("CV entry description").optional(),
    bullets: z.array(prose("CV bullet")).optional(),
  })
  .strict();

export const cvSchema = z
  .object({
    name: prose("name"),
    title: prose("title"),
    location: prose("location"),
    email: z.string().email(),
    website: z.string().url().optional(),
    summary: prose("summary"),
    languages: z.array(
      z.object({ name: prose("language"), level: prose("level") }).strict(),
    ),
    experience: z.array(cvEntrySchema),
    education: z.array(cvEntrySchema),
    skills: z.array(
      z.object({ group: prose("skill group"), items: z.array(prose("skill")) }).strict(),
    ),
  })
  .strict();

export type CV = z.infer<typeof cvSchema>;

/* ---------- Site configuration ---------- */

export const dockItemSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("app"),
      id: slug,
      label: prose("dock label"),
      icon: publicPath,
    })
    .strict(),
  z
    .object({
      kind: z.literal("link"),
      id: slug,
      label: prose("dock label"),
      icon: publicPath,
      /** Must point at the platform the icon depicts. Spec section 8. */
      url: z.string().url(),
    })
    .strict(),
  z.object({ kind: z.literal("divider") }).strict(),
  z
    .object({
      kind: z.literal("trash"),
      id: slug,
      label: prose("dock label"),
      icon: publicPath,
      iconFull: publicPath,
    })
    .strict(),
]);

export type DockItem = z.infer<typeof dockItemSchema>;

export const siteConfigSchema = z
  .object({
    name: prose("name"),
    portfolioName: prose("portfolio name"),
    title: prose("title"),
    email: z.string().email(),
    location: prose("location"),
    url: z.string().url(),
    description: prose("description"),
    socials: z.array(
      z
        .object({
          id: slug,
          label: prose("social label"),
          url: z.string().url(),
          icon: publicPath,
        })
        .strict(),
    ),
    dock: z.array(dockItemSchema),
    defaults: z
      .object({
        wallpaper: publicPath,
        appearance: z.enum(["light", "dark", "auto"]),
        accent: z.enum([
          "blue",
          "purple",
          "pink",
          "red",
          "orange",
          "yellow",
          "green",
          "graphite",
        ]),
        dockPosition: z.enum(["left", "bottom", "right"]),
        dockSize: z.number().int().min(32).max(96),
        dockMagnification: z.boolean(),
      })
      .strict(),
    attribution: prose("attribution"),
  })
  .strict();

export type SiteConfig = z.infer<typeof siteConfigSchema>;

/* ---------- Folder metadata ---------- */

export const folderMetaSchema = z
  .object({
    id: folderSchema,
    label: prose("folder label"),
    /** Shown in the Finder path bar and window titles. */
    shortLabel: prose("folder short label"),
    description: prose("folder description"),
    /** CSS custom property name carrying this folder's identity colour. */
    colorVar: z.string().startsWith("--folder-"),
    icon: publicPath,
    order: z.number().int(),
  })
  .strict();

export type FolderMeta = z.infer<typeof folderMetaSchema>;

/* ---------- Wallpapers ---------- */

export const wallpaperSchema = z
  .object({
    id: slug,
    label: prose("wallpaper label"),
    /** 2x export, used by the desktop. */
    src: publicPath,
    /** 1x export, served to standard density displays. */
    src1x: publicPath,
    thumbnail: publicPath,
    /** Which appearance the wallpaper was designed for. */
    tone: z.enum(["light", "dark"]),
  })
  .strict();

export type Wallpaper = z.infer<typeof wallpaperSchema>;
