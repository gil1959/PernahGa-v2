import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import fs from 'fs';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
};

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const password = formData.get('password') as string;
    const businessName = formData.get('businessName') as string;
    const businessLicenseFile = formData.get('businessLicense') as File | null;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Data wajib tidak lengkap' }, { status: 400 });
    }

    // Check if email or phone exists
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 400 });
    }

    if (phone) {
      const existingPhone = await prisma.user.findFirst({ where: { phone } });
      if (existingPhone) {
        return NextResponse.json({ error: 'Nomor WhatsApp sudah terdaftar' }, { status: 400 });
      }
    }

    // Handle File Upload
    let licensePath = null;
    if (businessLicenseFile && businessLicenseFile.size > 0) {
      const buffer = Buffer.from(await businessLicenseFile.arrayBuffer());
      const filename = `${Date.now()}-${businessLicenseFile.name.replace(/\s+/g, '_')}`;
      
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
      
      await writeFile(path.join(uploadDir, filename), buffer);
      licensePath = `/uploads/${filename}`;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const role = email.includes('admin') ? 'ADMIN' : 'USER';

    // Get system settings to check if SMTP is enabled
    let sysSettings = await prisma.systemSetting.findUnique({ where: { id: 'global' } });
    const isSmtpEnabled = sysSettings?.smtpEnabled;
    const isAutoVerified = !isSmtpEnabled; // kalau smtp mati, tidak usah OTP, langsung verify

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role,
        emailVerified: isAutoVerified
      }
    });

    await prisma.business.create({
      data: {
        name: businessName && businessName.trim() !== "" ? businessName : `Bisnis ${name}`,
        businessLicense: licensePath,
        userId: user.id
      }
    });

    if (isSmtpEnabled && sysSettings?.smtpHost) {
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
          // Clean the password just in case user pasted it with spaces
          pass: sysSettings.smtpPass?.replace(/\s+/g, '') || ''
        }
      });

      try {
        const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
        await transporter.sendMail({
          from: fromHeader,
          to: email,
          subject: 'Kode Verifikasi Akun PernahGa',
          html: `
            <div style="font-family: Arial, sans-serif; max-w-md; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
              <h2 style="color: #333; text-align: center;">Verifikasi Akun PernahGa</h2>
              <p>Halo <strong>${name}</strong>,</p>
              <p>Terima kasih telah mendaftar di PernahGa. Untuk melanjutkan pendaftaran dan mengaktifkan ruang kerja Anda, masukkan kode OTP 6 digit berikut pada halaman verifikasi:</p>
              <div style="text-align: center; margin: 20px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #22c55e; padding: 10px 20px; border: 2px dashed #22c55e; border-radius: 8px;">${otp}</span>
              </div>
              <p style="color: #666; font-size: 14px;">Kode ini akan kedaluwarsa dalam 15 menit. Jangan berikan kode ini kepada siapa pun.</p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="color: #999; font-size: 12px; text-align: center;">&copy; 2026 PernahGa. All rights reserved.</p>
            </div>
          `
        });
        console.log(`[EMAIL SENT] OTP untuk ${email} berhasil dikirim.`);
      } catch (mailError) {
        console.error("[EMAIL ERROR] Gagal mengirim email:", mailError);
      }

      return NextResponse.json({ message: 'Registrasi berhasil, silakan periksa email untuk OTP', userId: user.id, requiresOTP: true });
    } else {
      // Auto-verify (SMTP disabled)
      return NextResponse.json({ message: 'Registrasi berhasil', userId: user.id, requiresOTP: false });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}
