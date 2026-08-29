import type { MetadataRoute } from "next";

import { config } from "@/lib/content";

export default function robots(): MetadataRoute.Robots {
  const base = config.url.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${base}/sitemap.xml`,
  };
}
