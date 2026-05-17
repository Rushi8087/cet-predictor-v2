import { getAllColleges } from "@/lib/predictor";
import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const colleges = getAllColleges();
  const baseUrl = "https://cetpredictor.in";

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/predict`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/colleges`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/cutoffs`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/compare`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  ];

  const collegePages: MetadataRoute.Sitemap = colleges.map((c) => ({
    url: `${baseUrl}/colleges/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...collegePages];
}
