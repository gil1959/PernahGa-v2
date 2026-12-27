import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { parseBlogGallery, toAbsoluteImageUrl } from "@/lib/blog-media";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://pernahga.com").replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    {
      url: `${baseUrl}/layanan/upload-playstore`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/fitur/wa-cs-ai`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/fitur/instagram-autopost`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/fitur/website-kustom`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/tentang`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/legal`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  ];

  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: {
        slug: true,
        updatedAt: true,
        imageUrl: true,
        seoImageUrl: true,
        galleryImagesJson: true,
      },
    });

    const blogRoutes: MetadataRoute.Sitemap = posts.map((p) => {
      const imgs = new Set<string>();
      if (p.seoImageUrl) imgs.add(toAbsoluteImageUrl(p.seoImageUrl, baseUrl));
      if (p.imageUrl) imgs.add(toAbsoluteImageUrl(p.imageUrl, baseUrl));
      for (const g of parseBlogGallery(p.galleryImagesJson)) {
        imgs.add(toAbsoluteImageUrl(g.url, baseUrl));
      }

      return {
        url: `${baseUrl}/blog/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
        ...(imgs.size > 0 ? { images: Array.from(imgs) } : {}),
      };
    });

    return [...staticRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
