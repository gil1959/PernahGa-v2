"use client";
import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecaptchaWidget from "@/components/RecaptchaWidget";
import GoogleAuthButton, { getGoogleAuthErrorMessage } from "@/components/GoogleAuthButton";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialGoogleError = getGoogleAuthErrorMessage(searchParams.get("error"));

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialGoogleError);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, recaptchaToken }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.requireOtp) {
          await fetch("/api/auth/resend-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: data.email }),
          });
          router.push(`/register?step=verify&email=${encodeURIComponent(data.email)}`);
          return;
        }
        setCaptchaReset((n) => n + 1);
        throw new Error(data.error);
      }

      localStorage.setItem("role", data.role);

      if (data.role === "ADMIN") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/user");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Email atau password salah";
      setError(message || "Email atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-14rem)] pt-[72px] px-margin-sm md:px-margin py-space-2xl flex items-center justify-center bg-background">
        <div className="w-full max-w-md p-6 md:p-8 rounded-2xl border border-carbon bg-paper-white">
          <h1 className="font-headline-lg text-headline-lg-mobile uppercase text-carbon mb-2 text-center">
            Masuk ke Ruang Kerja
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center mb-6">
            Akses dashboard PernahGa untuk mengelola asisten AI bisnis Anda.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-medium"
            >
              {error}
            </div>
          )}

          <GoogleAuthButton mode="login" />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="font-label-md text-label-sm text-carbon">
                Email
              </label>
              <input
                id="login-email"
                required
                type="email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-paper-white focus:border-secondary"
                placeholder="nama@bisnisanda.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="login-password" className="font-label-md text-label-sm text-carbon">
                  Password
                </label>
                <Link href="/lupa-password" className="text-xs font-bold text-primary hover:underline">
                  Lupa password?
                </Link>
              </div>
              <input
                id="login-password"
                required
                type="password"
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon placeholder:text-on-surface-variant/70 focus:outline-none focus:bg-paper-white focus:border-secondary"
                placeholder="Masukkan password"
              />
            </div>

            <RecaptchaWidget
              onTokenChange={setRecaptchaToken}
              resetSignal={captchaReset}
            />

            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full py-2.5 rounded-xl border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors mt-2 disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <p className="mt-5 text-center font-body-sm text-body-sm text-on-surface-variant">
            Belum punya akun?{" "}
            <Link href="/register" className="text-primary font-bold hover:underline">
              Daftar Sekarang
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center font-label-md text-on-surface-variant">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
