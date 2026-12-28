import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  IconArrowRight,
  IconCalendar,
  IconMessageSquare,
  IconReceipt,
  IconSmartphone,
} from "@/components/Icons";
import WelcomeOrderModal from "@/components/WelcomeOrderModal";

export default async function UserDashboard() {
  const sessionUser = await getUserFromSession();
  if (!sessionUser) redirect("/login");

  const [user, playStoreCount, latestPaidSubscription] = await Promise.all([
    prisma.user.findUnique({
      where: { id: sessionUser.userId },
      include: { business: true },
    }),
    prisma.order.count({
      where: {
        userId: sessionUser.userId,
        category: "PLAYSTORE_UPLOAD",
        paymentStatus: "PAID",
      },
    }),
    prisma.order.findFirst({
      where: {
        userId: sessionUser.userId,
        category: "SUBSCRIPTION",
        paymentStatus: "PAID",
      },
      orderBy: { paidAt: "desc" },
      select: { packageName: true, paidAt: true },
    }),
  ]);

  if (!user) redirect("/login");

  const biz = user.business;
  const plan = biz?.plan || "FREE";
  const activePlanLabel = latestPaidSubscription?.packageName || plan;

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <Suspense fallback={null}>
        <WelcomeOrderModal />
      </Suspense>

      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full border-2 border-carbon bg-sky-wash overflow-hidden flex items-center justify-center shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-headline-sm text-xl text-carbon">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
              Ringkasan Bisnis
            </h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              {biz?.name || user.name} · Pantau paket aktif, sisa kredit AI, dan progres publikasi aplikasi.
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/user/playstore-uploads"
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors self-start sm:self-auto"
        >
          <span>Status Upload Aplikasi</span>
          <IconArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Paket Aktif
              </h2>
              <IconReceipt className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl font-extrabold text-carbon">{activePlanLabel}</span>
              <span
                className={`px-2 py-0.5 rounded-full border border-carbon text-[11px] font-bold text-carbon ${
                  plan !== "FREE" ? "bg-mint-pop" : "bg-soft-mist"
                }`}
              >
                {plan !== "FREE" ? "Aktif" : "Dasar"}
              </span>
            </div>
          </div>
          <Link href="/dashboard/user/billing" className="text-xs font-bold text-primary hover:underline">
            Kelola tagihan &amp; paket
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Kredit WA AI CS
              </h2>
              <IconMessageSquare className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-2xl font-extrabold text-carbon tabular-nums">
              {(biz?.waCredits ?? 0).toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              {biz?.waCsUnlocked ? "Akses Terbuka" : "Terkunci (sesuai paket)"}
            </p>
          </div>
          <Link href="/dashboard/user/wa-cs" className="text-xs font-bold text-primary hover:underline">
            {biz?.waCsUnlocked ? "Buka Workspace WA CS" : "Lihat detail fitur"}
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Kredit Konten IG/FB
              </h2>
              <IconCalendar className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-2xl font-extrabold text-carbon tabular-nums">
              {(biz?.igCredits ?? 0).toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              {biz?.igContentUnlocked ? "Akses Terbuka" : "Terkunci (sesuai paket)"}
            </p>
          </div>
          <Link href="/dashboard/user/ig-content" className="text-xs font-bold text-primary hover:underline">
            {biz?.igContentUnlocked ? "Buka Jadwal IG/FB" : "Lihat detail fitur"}
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Upload Play Store
              </h2>
              <IconSmartphone className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-2xl font-extrabold text-carbon tabular-nums">{playStoreCount}</p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              Pesanan publikasi aplikasi aktif
            </p>
          </div>
          <Link
            href="/dashboard/user/playstore-uploads"
            className="text-xs font-bold text-primary hover:underline"
          >
            Pantau status aplikasi
          </Link>
        </div>
      </div>

      <div className="bg-sunburst/20 border border-carbon rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
            Lengkapi Profil &amp; Keamanan Akun
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[60ch]">
            Perbarui foto profil, data bisnis, alamat email, maupun password akun Anda kapan saja di halaman pengaturan.
          </p>
        </div>
        <Link
          href="/dashboard/user/settings"
          className="min-h-[42px] shrink-0 inline-flex items-center justify-center px-5 py-2.5 bg-paper-white border border-carbon text-carbon font-label-md text-label-sm rounded-full hover:bg-carbon hover:text-paper-white transition-colors"
        >
          Pengaturan Akun
        </Link>
      </div>
    </main>
  );
}
