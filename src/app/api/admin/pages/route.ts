import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const pages = await prisma.pageContent.findMany();
    return NextResponse.json(pages);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { slug, titleId, contentId, titleEn, contentEn } = await req.json();

    const page = await prisma.pageContent.upsert({
      where: { slug },
      update: { titleId, contentId, titleEn, contentEn },
      create: { slug, titleId, contentId, titleEn, contentEn }
    });

    return NextResponse.json({ message: 'Halaman berhasil disimpan', page });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
