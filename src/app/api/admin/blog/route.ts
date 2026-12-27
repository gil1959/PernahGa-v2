import { NextResponse } from "next/server";
import { getUserFromSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  normalizeBlogImageUrl,
  parseBlogGallery,
  sanitizeBlogGalleryInput,
} from "@/lib/blog-media";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET() {
  const user = await getUserFromSession();
  const isAdmin = user?.role === "ADMIN";

  const posts = await prisma.blogPost.findMany({
    where: isAdmin ? {} : { published: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      summary: true,
      author: true,
      published: true,
      featuredColor: true,
      readMinutes: true,
      tags: true,
      imageUrl: true,
      imageAlt: true,
      imageCaption: true,
      galleryImagesJson: true,
      seoImageUrl: true,
      seoImageAlt: true,
      createdAt: true,
    },
  });

  return NextResponse.json(
    posts.map((p) => ({
      ...p,
      galleryImages: parseBlogGallery(p.galleryImagesJson),
    }))
  );
}

export async function POST(req: Request) {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const {
    title,
    category,
    summary,
    content,
    author,
    published,
    featuredColor,
    readMinutes,
    seoTitle,
    metaKeywords,
    metaDescription,
    socialTitle,
    socialDesc,
    tags,
    imageUrl,
    imageAlt,
    imageCaption,
    galleryImages,
    seoImageUrl,
    seoImageAlt,
  } = body;

  if (!title || !category || !summary || !content) {
    return NextResponse.json(
      { error: "Judul, kategori, ringkasan, dan isi wajib diisi." },
      { status: 400 }
    );
  }

  let slug = slugify(title);
  const existing = await prisma.blogPost.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  const cleanGallery = sanitizeBlogGalleryInput(galleryImages);

  const post = await prisma.blogPost.create({
    data: {
      slug,
      title,
      category,
      summary,
      content,
      author: author || "Tim Riset PernahGa",
      published: published ?? false,
      featuredColor: featuredColor || "sky-wash",
      readMinutes: Number(readMinutes) || 5,
      seoTitle: seoTitle || null,
      metaKeywords: metaKeywords || null,
      metaDescription: metaDescription || null,
      socialTitle: socialTitle || null,
      socialDesc: socialDesc || null,
      tags: tags || null,
      imageUrl: normalizeBlogImageUrl(imageUrl),
      imageAlt: typeof imageAlt === "string" && imageAlt.trim() ? imageAlt.trim().slice(0, 200) : null,
      imageCaption:
        typeof imageCaption === "string" && imageCaption.trim()
          ? imageCaption.trim().slice(0, 300)
          : null,
      galleryImagesJson: cleanGallery.length > 0 ? JSON.stringify(cleanGallery) : null,
      seoImageUrl: normalizeBlogImageUrl(seoImageUrl),
      seoImageAlt:
        typeof seoImageAlt === "string" && seoImageAlt.trim()
          ? seoImageAlt.trim().slice(0, 200)
          : null,
    },
  });

  return NextResponse.json(
    { ...post, galleryImages: parseBlogGallery(post.galleryImagesJson) },
    { status: 201 }
  );
}
