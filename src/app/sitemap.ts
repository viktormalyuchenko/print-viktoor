import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://print.viktoor.ru",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    // Позже сюда можно будет добавить динамические SEO-страницы (например /planer-2026)
  ];
}
