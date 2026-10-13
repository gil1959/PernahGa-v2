import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();
    
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: 'User tidak ditemukan' }, { status: 404 });

    const code = await prisma.oTPCode.findFirst({
      where: {
        userId: user.id,
        code: otp,
        purpose: 'EMAIL_VERIFY',
        used: false,
        expiresAt: { gt: new Date() }
      }
    });

    if (!code) {
      return NextResponse.json({ error: 'Kode OTP tidak valid atau sudah kedaluwarsa' }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.oTPCode.update({ where: { id: code.id }, data: { used: true } }),
      prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } })
    ]);

    const token = jwt.sign(
      { userId: user.id, role: user.role, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const response = NextResponse.json({ message: 'Verifikasi berhasil', token, role: user.role });
    response.cookies.set('pg_token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
