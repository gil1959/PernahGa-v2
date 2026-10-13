import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { phoneNumber, systemPrompt, autoReply } = await req.json();
    
    // Get business id
    const user = await prisma.user.findUnique({ where: { id: session.userId }, include: { business: true }});
    if (!user || !user.business) return NextResponse.json({ error: 'Bisnis tidak ditemukan' }, { status: 404 });

    const config = await prisma.whatsappConfig.upsert({
      where: { businessId: user.business.id },
      update: { phoneNumber, systemPrompt, autoReply },
      create: {
        businessId: user.business.id,
        phoneNumber,
        systemPrompt,
        autoReply,
        status: phoneNumber ? 'CONNECTED' : 'DISCONNECTED'
      }
    });

    return NextResponse.json({ message: 'Konfigurasi WA berhasil disimpan', config });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
