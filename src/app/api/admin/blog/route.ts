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

// GET - list all posts (admin: all, public: published only)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const user = await getUserFromSession();
  const isAdmin = user?.role === 'ADMIN';

  const posts = await prisma.blogPost.findMany({
    where: isAdmin ? {} : { published: true },
    orderBy: { createdAt: 'desc' },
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
      createdAt: true,
    }
  });

  return NextResponse.json(posts);
}

// POST - create new post
export async function POST(req: Request) {
  const user = await getUserFromSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { title, category, summary, content, author, published, featuredColor, readMinutes, seoTitle, metaKeywords, metaDescription, socialTitle, socialDesc, tags } = body;

  if (!title || !category || !summary || !content) {
    return NextResponse.json({ error: 'Judul, kategori, ringkasan, dan isi wajib diisi.' }, { status: 400 });
  }

  let slug = slugify(title);
  // Ensure unique slug
  const existing = await prisma.blogPost.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  const post = await prisma.blogPost.create({
    data: {
      slug,
      title,
      category,
      summary,
      content,
      author: author || 'Tim Riset PernahGa',
      published: published ?? false,
      featuredColor: featuredColor || 'sky-wash',
      readMinutes: readMinutes || 5,
      seoTitle,
      metaKeywords,
      metaDescription,
      socialTitle,
      socialDesc,
      tags,
    }
  });

  return NextResponse.json(post, { status: 201 });
}
