import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import nodemailer from 'nodemailer';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
};

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: 'Email tidak ditemukan' }, { status: 404 });
    }

    if (user.emailVerified) {
      return NextResponse.json({ error: 'Akun ini sudah terverifikasi' }, { status: 400 });
    }

    let sysSettings = await prisma.systemSetting.findUnique({ where: { id: 'global' } });
    const isSmtpEnabled = sysSettings?.smtpEnabled;

    if (!isSmtpEnabled || !sysSettings?.smtpHost) {
      return NextResponse.json({ error: 'Fitur email dinonaktifkan oleh sistem' }, { status: 400 });
    }

    // Invalidate old OTPs for this user
    await prisma.oTPCode.deleteMany({
      where: { userId: user.id, purpose: 'EMAIL_VERIFY' }
    });

    const otp = generateOTP();
    await prisma.oTPCode.create({
      data: {
        userId: user.id,
        code: otp,
        purpose: 'EMAIL_VERIFY',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000)
      }
    });

    const transporter = nodemailer.createTransport({
      host: sysSettings.smtpHost,
      port: sysSettings.smtpPort || 587,
      secure: sysSettings.smtpPort === 465,
      auth: {
        user: sysSettings.smtpUser || '',
        pass: sysSettings.smtpPass?.replace(/\s+/g, '') || ''
      }
    });

    const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: 'Kirim Ulang: Kode Verifikasi Akun PernahGa',
      html: `
        <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Verifikasi Akun PernahGa</h2>
          <p>Halo <strong>${user.name}</strong>,</p>
          <p>Anda meminta kami mengirimkan ulang kode OTP Anda. Berikut adalah kode 6 digit terbaru untuk memverifikasi akun Anda:</p>
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #22c55e; padding: 10px 20px; border: 2px dashed #22c55e; border-radius: 8px;">${otp}</span>
          </div>
          <p style="color: #666; font-size: 14px;">Kode ini akan kedaluwarsa dalam 15 menit. Mohon cek folder <strong>Spam</strong> atau <strong>Promosi</strong> jika email ini tidak muncul di inbox utama Anda.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #999; font-size: 12px; text-align: center;">&copy; 2026 PernahGa. All rights reserved.</p>
        </div>
      `
    });

    return NextResponse.json({ message: 'Kode OTP telah dikirim ulang' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server saat mengirim email' }, { status: 500 });
  }
}