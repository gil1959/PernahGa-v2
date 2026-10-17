import { NextResponse } from 'next/server';
import { getUserFromSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// GET single post by id
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 });
  return NextResponse.json(post);
}

// PUT - update post
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUserFromSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { title, category, summary, content, author, published, featuredColor, readMinutes, seoTitle, metaKeywords, metaDescription, socialTitle, socialDesc, tags } = body;

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Tidak ditemukan' }, { status: 404 });

  let slug = existing.slug;
  if (title && title !== existing.title) {
    const newSlug = slugify(title);
    const conflict = await prisma.blogPost.findFirst({ where: { slug: newSlug, NOT: { id } } });
    slug = conflict ? `${newSlug}-${Date.now()}` : newSlug;
  }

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
      readMinutes: readMinutes ?? existing.readMinutes,
      seoTitle: seoTitle ?? existing.seoTitle,
      metaKeywords: metaKeywords ?? existing.metaKeywords,
      metaDescription: metaDescription ?? existing.metaDescription,
      socialTitle: socialTitle ?? existing.socialTitle,
      socialDesc: socialDesc ?? existing.socialDesc,
      tags: tags ?? existing.tags,
    }
  });

  return NextResponse.json(post);
}

// DELETE
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUserFromSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
