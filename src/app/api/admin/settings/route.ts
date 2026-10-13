import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserFromSession } from '@/lib/auth';
import nodemailer from 'nodemailer';

export async function GET() {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let settings = await prisma.systemSetting.findUnique({ where: { id: 'global' } });
    if (!settings) {
      settings = await prisma.systemSetting.create({ data: { id: 'global' } });
    }

    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { smtpEnabled, smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = await req.json();

    if (smtpEnabled) {
      // Test the SMTP connection first
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort ? parseInt(smtpPort) : 587,
          secure: parseInt(smtpPort) === 465,
          auth: {
            user: smtpUser,
            // Clean up the pass string just in case
            pass: smtpPass?.replace(/\s+/g, '') || ''
          }
        });
        await transporter.verify();
      } catch (err: any) {
        console.error("SMTP Verify Error: ", err);
        return NextResponse.json({ error: `Gagal terhubung ke SMTP: ${err.message}` }, { status: 400 });
      }
    }

    const settings = await prisma.systemSetting.upsert({
      where: { id: 'global' },
      update: {
        smtpEnabled,
        smtpHost,
        smtpPort: smtpPort ? parseInt(smtpPort) : null,
        smtpUser,
        smtpPass,
        smtpFrom
      },
      create: {
        id: 'global',
        smtpEnabled,
        smtpHost,
        smtpPort: smtpPort ? parseInt(smtpPort) : null,
        smtpUser,
        smtpPass,
        smtpFrom
      }
    });

    return NextResponse.json({ message: 'Settings saved successfully', settings });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}