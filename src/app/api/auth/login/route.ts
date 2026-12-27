import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { attachSessionCookie, signSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { isValidEmail, normalizeEmail } from "@/lib/sanitize";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`login:ip:${ip}`, 15, 10 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSec);
    }

    const body = await req.json().catch(() => null);
    const rawEmail = typeof body?.email === "string" ? body.email : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const recaptchaToken =
      typeof body?.recaptchaToken === "string" ? body.recaptchaToken : undefined;

    const email = normalizeEmail(rawEmail);
    if (!isValidEmail(email) || !password || password.length > 128) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }

    const emailLimit = checkRateLimit(`login:email:${email}`, 8, 10 * 60 * 1000);
    if (!emailLimit.allowed) {
      return rateLimitResponse(
        emailLimit.retryAfterSec,
        `Terlalu banyak percobaan login gagal. Coba lagi dalam ${emailLimit.retryAfterSec} detik.`
      );
    }

    const captcha = await verifyRecaptchaToken(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json({ error: captcha.error }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
    }

    if (!user.emailVerified) {
      return NextResponse.json(
        { error: "Akun belum diverifikasi", requireOtp: true, email: user.email },
        { status: 403 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    const response = NextResponse.json({
      message: "Login berhasil",
      role: user.role,
      name: user.name,
    });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
