import type { MetadataRoute } from "next";
import { origin } from "./seo";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return origin
    ? {
        rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/studio"] },
        sitemap: origin + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
