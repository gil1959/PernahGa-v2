import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

export async function sendSystemEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  const sysSettings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
  if (!sysSettings?.smtpEnabled || !sysSettings?.smtpHost) {
    throw new Error(
      "Layanan email SMTP belum diaktifkan. Hubungi tim dukungan untuk bantuan perubahan ini."
    );
  }

  const transporter = nodemailer.createTransport({
    host: sysSettings.smtpHost,
    port: sysSettings.smtpPort || 587,
    secure: sysSettings.smtpPort === 465,
    auth: {
      user: sysSettings.smtpUser || "",
      pass: sysSettings.smtpPass?.replace(/\s+/g, "") || "",
    },
  });

  const fromHeader = sysSettings.smtpFrom || '"PernahGa" <noreply@pernahga.com>';
  await transporter.sendMail({
    from: fromHeader,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
}
