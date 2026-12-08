import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconArrowLeft, IconCalendar } from "@/components/Icons";

export default async function UserIGContentPage() {
  const user = await getUserFromSession();
  if (!user) redirect("/login");

  return (
    <main className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          Konten Instagram
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Kelola draf caption, rekomendasi visual, dan jadwal publikasi otomatis akun Instagram Bisnis Anda.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 flex flex-col items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-lavender border border-carbon flex items-center justify-center text-carbon">
          <IconCalendar className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
            Hubungkan Akun Instagram Bisnis
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[56ch]">
            Modul penjadwalan Instagram sedang disiapkan untuk workspace Anda. Sambil menunggu aktivasi Meta Graph API akun Anda, lengkapi dulu informasi WhatsApp CS dan profil bisnis.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/dashboard/user/wa-cs"
            className="min-h-[42px] inline-flex items-center px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
          >
            Siapkan WhatsApp AI CS
          </Link>
          <a
            href="https://wa.me/6281538724063"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] inline-flex items-center px-5 py-2 rounded-xl border border-carbon bg-paper-white text-carbon font-label-md text-label-sm hover:bg-soft-mist transition-colors"
          >
            Bantuan Onboarding via WA
          </a>
        </div>
      </div>
    </main>
  );
}
