import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();

    if (!token || !newPassword) {
      return NextResponse.json({ error: 'Token atau password tidak valid' }, { status: 400 });
    }

    const resetEntry = await prisma.oTPCode.findFirst({
      where: { code: token, purpose: 'PASSWORD_RESET' }
    });

    if (!resetEntry) {
      return NextResponse.json({ error: 'Token tidak valid atau sudah digunakan' }, { status: 400 });
    }

    if (resetEntry.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Token sudah kedaluwarsa' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: resetEntry.userId },
      data: { passwordHash }
    });

    await prisma.oTPCode.delete({
      where: { id: resetEntry.id }
    });

    return NextResponse.json({ message: 'Password berhasil diubah' });
  } catch (error) {
    console.error("Confirm Reset Error:", error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}