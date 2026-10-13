import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { name, phone, businessName } = await req.json();

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: { 
        name, 
        phone,
        business: {
          update: { name: businessName }
        }
      },
      include: { business: true }
    });

    return NextResponse.json({ message: 'Profil berhasil diperbarui', user });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
