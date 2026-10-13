import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { title, description } = await req.json();
    
    const user = await prisma.user.findUnique({ where: { id: session.userId }, include: { business: true }});
    if (!user || !user.business) return NextResponse.json({ error: 'Bisnis tidak ditemukan' }, { status: 404 });

    const ticket = await prisma.webTicket.create({
      data: {
        businessId: user.business.id,
        title,
        description
      }
    });

    return NextResponse.json({ message: 'Tiket berhasil dibuat', ticket });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
