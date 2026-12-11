import type { MetadataRoute } from "next";

const BASE_URL = "https://3slandkraftllp.co.in";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
