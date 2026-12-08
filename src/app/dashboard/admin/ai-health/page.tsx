import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconActivity, IconArrowLeft } from "@/components/Icons";

export default async function AdminAI() {
  const user = await getUserFromSession();
  if (!user || user.role !== "ADMIN") redirect("/login");

  return (
    <main className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Sistem
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Pemantauan Layanan AI
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Pantau konektivitas model AI dan integrasi WhatsApp Cloud API.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 flex flex-col items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-sky-wash border border-carbon flex items-center justify-center text-carbon">
          <IconActivity className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
            Telemetri Real-Time Sedang Disiapkan
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[56ch]">
            Grafik latensi respons AI dan log webhook WhatsApp Cloud API akan tampil otomatis pada halaman ini setelah modul telemetri diaktifkan.
          </p>
        </div>
        <Link
          href="/dashboard/admin/settings"
          className="min-h-[40px] inline-flex items-center px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-sm hover:bg-primary transition-colors"
        >
          Periksa Pengaturan Sistem
        </Link>
      </div>
    </main>
  );
}
