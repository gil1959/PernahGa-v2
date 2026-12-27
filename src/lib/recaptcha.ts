import prisma from "@/lib/prisma";

export async function verifyRecaptchaToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<{ ok: boolean; bypassed?: boolean; error?: string }> {
  let settings = null;
  try {
    settings = await prisma.systemSetting.findUnique({ where: { id: "global" } });
  } catch {
    return { ok: true, bypassed: true };
  }

  if (!settings?.recaptchaEnabled) {
    return { ok: true, bypassed: true };
  }

  const secret = settings.recaptchaSecretKey?.trim();
  if (!secret) {
    return {
      ok: false,
      error: "Konfigurasi Secret Key reCAPTCHA belum diisi oleh Admin.",
    };
  }

  if (!token || typeof token !== "string" || token.trim().length < 10) {
    return {
      ok: false,
      error: "Harap selesaikan verifikasi reCAPTCHA terlebih dahulu.",
    };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", token.trim());
    if (remoteIp) {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: "Gagal memverifikasi reCAPTCHA ke server Google." };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: "Verifikasi reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang." };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Koneksi verifikasi reCAPTCHA terganggu. Silakan coba lagi." };
  }
}
