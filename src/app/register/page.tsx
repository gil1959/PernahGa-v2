"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    businessName: ""
  });
  const [fileData, setFileData] = useState<File | null>(null);
  
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (searchParams.get("step") === "verify") {
      setStep(2);
      const eml = searchParams.get("email");
      if (eml) {
        setFormData(prev => ({ ...prev, email: eml }));
        setSuccess("OTP telah dikirim ulang ke email Anda. Silakan cek folder Kotak Masuk atau Spam.");
      }
    }
  }, [searchParams]);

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
      setError("Password tidak cocok");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password minimal 8 karakter");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("phone", formData.phone);
      data.append("password", formData.password);
      data.append("businessName", formData.businessName);
      if (fileData) {
        data.append("businessLicense", fileData);
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: data
      });
      const resData = await res.json();
      
      if (!res.ok) throw new Error(resData.error);
      
      if (resData.requiresOTP) {
        setSuccess("Kode OTP telah dikirim ke email Anda!");
        setStep(2);
      } else {
        // Auto-verified because SMTP is off
        setSuccess("Registrasi berhasil! Silakan login.");
        setTimeout(() => router.push("/login"), 1500);
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, otp })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      // Save token
      document.cookie = `pg_token=${data.token}; path=/; max-age=604800`;
      setSuccess("Verifikasi berhasil! Mengalihkan...");
      
      setTimeout(() => {
        router.push(data.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/user");
      }, 1000);
      
    } catch (err: any) {
      setError(err.message || "OTP tidak valid");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-28 pb-space-2xl px-margin-sm md:px-margin flex flex-col items-center justify-center bg-soft-mist relative overflow-hidden">
        <div className="relative z-10 w-full max-w-md p-space-lg md:p-space-xl rounded-[28px] border border-carbon bg-paper-white shadow-[4px_4px_0px_#000000]">
          <h1 className="font-heading-lg text-heading-lg text-carbon mb-space-sm text-center">
            {step === 1 ? "Mulai Gratis" : "Verifikasi Email"}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant text-center mb-space-lg">
            {step === 1 
              ? "Daftar sekarang dan nikmati trial 3 hari." 
              : "Masukkan 6 digit kode OTP yang kami kirim ke email Anda. (Mohon periksa folder Spam/Promosi jika tidak ada di Kotak Masuk)"}
          </p>

          {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl border border-red-300 text-sm">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-xl border border-green-300 text-sm">{success}</div>}

          {step === 1 ? (
            <form onSubmit={handleRegister} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Nama Lengkap</label>
                <input required name="name" value={formData.name} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="John Doe" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Email</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="john@bisnis.com" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">No WhatsApp</label>
                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="08123456789" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Nama Bisnis</label>
                <input required type="text" name="businessName" value={formData.businessName} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="Nama Usaha Anda" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Upload Izin Bisnis (Opsional)</label>
                <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-sky-wash file:text-carbon hover:file:bg-carbon hover:file:text-white" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Password</label>
                <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="Minimal 8 karakter" />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Konfirmasi Password</label>
                <input required type="password" name="confirm" value={formData.confirm} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop" placeholder="Ulangi password" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-space-sm rounded-xl border border-carbon bg-sunburst text-carbon font-label-lg text-label-lg shadow-[2px_2px_0px_#000000] hover:bg-yellow-300 transition-all hover:-translate-y-0.5 mt-space-xs disabled:opacity-50">
                {loading ? "Memproses..." : "Daftar Sekarang"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label className="font-label-md text-label-md text-carbon">Kode OTP 6 Digit</label>
                <input required type="text" maxLength={6} value={otp} onChange={(e) => { setOtp(e.target.value); setError(""); }} className="w-full px-space-md py-space-sm rounded-xl border border-carbon bg-paper-white shadow-[2px_2px_0px_#000000] focus:outline-none focus:ring-2 focus:ring-mint-pop text-center text-2xl tracking-widest" placeholder="123456" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-space-sm rounded-xl border border-carbon bg-mint-pop text-carbon font-label-lg text-label-lg shadow-[2px_2px_0px_#000000] hover:brightness-110 transition-all hover:-translate-y-0.5 mt-space-xs disabled:opacity-50">
                {loading ? "Memverifikasi..." : "Verifikasi & Masuk"}
              </button>
            </form>
          )}

          <p className="mt-space-md text-center font-body-sm text-body-sm text-on-surface-variant">
            Sudah punya akun? <a href="/login" className="text-mint-pop font-bold hover:underline">Masuk</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function Register() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-soft-mist flex items-center justify-center font-bold">Memuat...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
