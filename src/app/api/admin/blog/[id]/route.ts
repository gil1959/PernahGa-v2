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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return NextResponse.json({
    ...post,
    galleryImages: parseBlogGallery(post.galleryImagesJson),
  });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });

  let slug = existing.slug;
  if (title && title !== existing.title) {
    const newSlug = slugify(title);
    const conflict = await prisma.blogPost.findFirst({
      where: { slug: newSlug, NOT: { id } },
    });
    slug = conflict ? `${newSlug}-${Date.now()}` : newSlug;
  }

  const nextGalleryJson =
    galleryImages !== undefined
      ? (() => {
          const clean = sanitizeBlogGalleryInput(galleryImages);
          return clean.length > 0 ? JSON.stringify(clean) : null;
        })()
      : existing.galleryImagesJson;

  const post = await prisma.blogPost.update({
    where: { id },
    data: {
      slug,
      title: title ?? existing.title,
      category: category ?? existing.category,
      summary: summary ?? existing.summary,
      content: content ?? existing.content,
      author: author ?? existing.author,
      published: published ?? existing.published,
      featuredColor: featuredColor ?? existing.featuredColor,
      readMinutes: readMinutes !== undefined ? Number(readMinutes) || 5 : existing.readMinutes,
      seoTitle: seoTitle !== undefined ? seoTitle || null : existing.seoTitle,
      metaKeywords: metaKeywords !== undefined ? metaKeywords || null : existing.metaKeywords,
      metaDescription:
        metaDescription !== undefined ? metaDescription || null : existing.metaDescription,
      socialTitle: socialTitle !== undefined ? socialTitle || null : existing.socialTitle,
      socialDesc: socialDesc !== undefined ? socialDesc || null : existing.socialDesc,
      tags: tags !== undefined ? tags || null : existing.tags,
      imageUrl: imageUrl !== undefined ? normalizeBlogImageUrl(imageUrl) : existing.imageUrl,
      imageAlt:
        imageAlt !== undefined
          ? typeof imageAlt === "string" && imageAlt.trim()
            ? imageAlt.trim().slice(0, 200)
            : null
          : existing.imageAlt,
      imageCaption:
        imageCaption !== undefined
          ? typeof imageCaption === "string" && imageCaption.trim()
            ? imageCaption.trim().slice(0, 300)
            : null
          : existing.imageCaption,
      galleryImagesJson: nextGalleryJson,
      seoImageUrl:
        seoImageUrl !== undefined ? normalizeBlogImageUrl(seoImageUrl) : existing.seoImageUrl,
      seoImageAlt:
        seoImageAlt !== undefined
          ? typeof seoImageAlt === "string" && seoImageAlt.trim()
            ? seoImageAlt.trim().slice(0, 200)
            : null
          : existing.seoImageAlt,
    },
  });

  return NextResponse.json({
    ...post,
    galleryImages: parseBlogGallery(post.galleryImagesJson),
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
