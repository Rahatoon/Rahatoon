import { z } from "zod";
import cvData from "@/content/cv.json";

const cvSchema = z.object({
  name: z.string().min(1),
  portfolioName: z.string().min(1),
  headline: z.string().min(1),
  location: z.string().min(1),
  email: z.string().min(1),
  links: z.array(z.object({ label: z.string(), url: z.string() })),
  summary: z.string().min(1),
  education: z.array(
    z.object({
      institution: z.string(),
      program: z.string(),
      start: z.string(),
      end: z.string(),
      note: z.string().optional(),
    }),
  ),
  experience: z.array(
    z.object({
      role: z.string(),
      organisation: z.string(),
      start: z.string(),
      end: z.string(),
      summary: z.string(),
    }),
  ),
  skills: z.object({
    tools: z.array(z.string()),
    languages: z.array(z.string()),
  }),
  awards: z.array(
    z.object({
      title: z.string(),
      project: z.string(),
      year: z.number().int(),
    }),
  ),
});

export type CV = z.infer<typeof cvSchema>;

export function getCV(): CV {
  const result = cvSchema.safeParse(cvData);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid content/cv.json:\n${issues}`);
  }

  return result.data;
}
