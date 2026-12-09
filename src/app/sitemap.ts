import type { MetadataRoute } from "next";
import { lookAroundLocations } from "@/data/lookAround";

const BASE_URL = "https://3slandcraft.example.com"; // update once the real domain is live

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/progress",
    "/about",
    "/contact",
    "/masterplan-interactive",
    "/look-around",
    ...lookAroundLocations.map((l) => `/look-around/${l.slug}`),
  ];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
