"use client";
import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RecaptchaWidget from "@/components/RecaptchaWidget";
import GoogleAuthButton, { getGoogleAuthErrorMessage } from "@/components/GoogleAuthButton";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialVerify = searchParams.get("step") === "verify";
  const initialEmail = searchParams.get("email") || "";
  const initialGoogleError = getGoogleAuthErrorMessage(searchParams.get("error"));
  const [step, setStep] = useState(initialVerify ? 2 : 1);
  const [formData, setFormData] = useState({
    name: "",
    email: initialVerify ? initialEmail : "",
    phone: "",
    password: "",
    confirm: "",
    businessName: "",
  });
  const [fileData, setFileData] = useState<File | null>(null);

  const [otp, setOtp] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialGoogleError);
  const [success, setSuccess] = useState(
    initialVerify && initialEmail
      ? "Kode OTP telah dikirim ulang ke email Anda. Periksa kotak masuk atau folder spam."
      : ""
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileData(e.target.files[0]);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirm) {
      setError("Password dan konfirmasi password tidak cocok.");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("phone", formData.phone);
      data.append("password", formData.password);
      data.append("businessName", formData.businessName);
      data.append("recaptchaToken", recaptchaToken);
      if (fileData) {
        data.append("businessLicense", fileData);
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: data,
      });
      const resData = await res.json();

      if (!res.ok) {
        setCaptchaReset((n) => n + 1);
        throw new Error(resData.error);
      }

      if (resData.requireOtp) {
        setSuccess("Kode OTP telah dikirim ke email Anda.");
        setStep(2);
      } else {
        setSuccess("Registrasi berhasil! Mengalihkan ke halaman masuk...");
        setTimeout(() => router.push("/login"), 1500);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan saat mendaftar.";
      setError(message || "Terjadi kesalahan saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, otp }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      localStorage.setItem("role", data.role);
      setSuccess("Verifikasi berhasil! Mengalihkan ke dashboard...");

      setTimeout(() => {
        router.push(data.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/user");
      }, 1000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Kode OTP tidak valid.";
      setError(message || "Kode OTP tidak valid.");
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
            {step === 1 ? "Buat Akun Bisnis" : "Verifikasi Email"}
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center mb-6">
            {step === 1
              ? "Daftarkan akun ruang kerja PernahGa untuk mulai mengelola layanan bisnis Anda."
              : "Masukkan 6 digit kode OTP yang kami kirim ke email Anda. Periksa folder Spam jika belum masuk."}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 bg-error-container text-on-error-container rounded-xl border border-error text-sm font-medium"
            >
              {error}
            </div>
          )}
          {success && (
            <div
              role="status"
              className="mb-5 p-3.5 bg-mint-pop/25 text-carbon rounded-xl border border-carbon text-sm font-medium"
            >
              {success}
            </div>
          )}

          {step === 1 ? (
            <>
              <GoogleAuthButton mode="register" />
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-name" className="font-label-md text-label-sm text-carbon">
                  Nama Lengkap
                </label>
                <input
                  id="reg-name"
                  required
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="Nama lengkap Anda"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-email" className="font-label-md text-label-sm text-carbon">
                  Email
                </label>
                <input
                  id="reg-email"
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="nama@bisnisanda.com"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-phone" className="font-label-md text-label-sm text-carbon">
                  Nomor WhatsApp
                </label>
                <input
                  id="reg-phone"
                  required
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="08123456789"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-biz" className="font-label-md text-label-sm text-carbon">
                  Nama Bisnis
                </label>
                <input
                  id="reg-biz"
                  required
                  type="text"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="Contoh: Butik Zahra"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-license" className="font-label-md text-label-sm text-carbon">
                  Dokumen Izin Bisnis <span className="font-normal text-on-surface-variant">(Opsional)</span>
                </label>
                <input
                  id="reg-license"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 rounded-xl border border-carbon/30 bg-surface-container-low text-sm text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border file:border-carbon file:text-xs file:font-bold file:bg-sky-wash file:text-carbon hover:file:bg-carbon hover:file:text-paper-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-password" className="font-label-md text-label-sm text-carbon">
                  Password
                </label>
                <input
                  id="reg-password"
                  required
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="Minimal 8 karakter"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-confirm" className="font-label-md text-label-sm text-carbon">
                  Konfirmasi Password
                </label>
                <input
                  id="reg-confirm"
                  required
                  type="password"
                  name="confirm"
                  autoComplete="new-password"
                  value={formData.confirm}
                  onChange={handleChange}
                  className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-[16px] text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="Ulangi password"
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
                {loading ? "Memproses..." : "Daftar Sekarang"}
              </button>
            </form>
            </>
          ) : (
            <form onSubmit={handleVerify} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reg-otp" className="font-label-md text-label-sm text-carbon">
                  Kode OTP 6 Digit
                </label>
                <input
                  id="reg-otp"
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value);
                    setError("");
                  }}
                  className="min-h-[48px] w-full px-4 py-2.5 rounded-xl border border-carbon/30 bg-surface-container-low text-center text-2xl font-bold tracking-widest tabular-nums text-carbon focus:outline-none focus:bg-paper-white focus:border-secondary"
                  placeholder="123456"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="min-h-[46px] w-full py-2.5 rounded-xl border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary hover:border-primary transition-colors mt-1 disabled:opacity-50"
              >
                {loading ? "Memverifikasi..." : "Verifikasi & Masuk"}
              </button>
            </form>
          )}

          <p className="mt-5 text-center font-body-sm text-body-sm text-on-surface-variant">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function Register() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center font-label-md text-on-surface-variant">
          Memuat halaman pendaftaran...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
