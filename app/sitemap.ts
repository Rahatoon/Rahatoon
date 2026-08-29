import type { MetadataRoute } from "next";

import { allProjects, config } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = config.url.replace(/\/$/, "");

  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/work`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/certificates`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/cv`, changeFrequency: "yearly", priority: 0.6 },
    ...allProjects.map((project) => ({
      url: `${base}/work/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: project.isHero ? 0.8 : 0.6,
    })),
  ];
}
