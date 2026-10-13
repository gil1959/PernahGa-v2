import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import nodemailer from 'nodemailer';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return success anyway to prevent email enumeration attacks
      return NextResponse.json({ message: 'Jika email terdaftar, link telah dikirim.' });
    }

    let sysSettings = await prisma.systemSetting.findUnique({ where: { id: 'global' } });
    const isSmtpEnabled = sysSettings?.smtpEnabled;

    if (!isSmtpEnabled || !sysSettings?.smtpHost) {
      return NextResponse.json({ error: 'Fitur email (SMTP) sedang dinonaktifkan oleh Admin' }, { status: 400 });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Invalidate old tokens
    await prisma.oTPCode.deleteMany({
      where: { userId: user.id, purpose: 'PASSWORD_RESET' }
    });

    await prisma.oTPCode.create({
      data: {
        userId: user.id,
        code: resetToken,
        purpose: 'PASSWORD_RESET',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
      }
    });
    
    const transporter = nodemailer.createTransport({
      host: sysSettings.smtpHost,
      port: sysSettings.smtpPort ? parseInt(sysSettings.smtpPort.toString()) : 587,
      secure: sysSettings.smtpPort === 465,
      auth: {
        user: sysSettings.smtpUser || '',
        pass: sysSettings.smtpPass?.replace(/\s+/g, '') || ''
      }
    });

    try {
      await transporter.verify();
    } catch (verifyErr: any) {
      console.error("SMTP Verify Reset Password Error:", verifyErr);
      return NextResponse.json({ error: `SMTP Error: ${verifyErr.message}` }, { status: 500 });
    }

    const resetLink = `http://${req.headers.get('host')}/lupa-password/ubah?token=${resetToken}`;

    const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
    await transporter.sendMail({
      from: fromHeader,
      to: email,
      subject: 'Reset Password Akun PernahGa',
      html: `
        <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Reset Password PernahGa</h2>
          <p>Halo <strong>${user.name}</strong>,</p>
          <p>Seseorang meminta link untuk mereset password akun PernahGa Anda. Jika ini Anda, klik tombol di bawah ini untuk mengatur ulang password:</p>
          <div style="text-align: center; margin: 20px 0;">
            <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Ubah Password</a>
          </div>
          <p style="color: #666; font-size: 14px;">Link ini akan kedaluwarsa dalam 30 menit. Jika Anda tidak meminta reset password, abaikan email ini.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #999; font-size: 12px; text-align: center;">&copy; 2026 PernahGa. All rights reserved.</p>
        </div>
      `
    });

    return NextResponse.json({ message: 'Jika email terdaftar, link telah dikirim.' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server saat mengirim email' }, { status: 500 });
  }
}