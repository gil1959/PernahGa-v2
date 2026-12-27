import { Suspense } from "react";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  IconArrowRight,
  IconLock,
  IconReceipt,
  IconSettings,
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

  const plan = user.business?.plan || "FREE";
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
              {user.business?.name || user.name} · Pantau paket aktif, progres publikasi aplikasi, dan pengaturan akun Anda.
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Paket Langganan
              </h2>
              <IconReceipt className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-2xl font-extrabold text-carbon tracking-tight">
                {activePlanLabel}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full border border-carbon text-xs font-bold text-carbon ${
                  plan !== "FREE" ? "bg-mint-pop" : "bg-soft-mist"
                }`}
              >
                {plan !== "FREE" ? "Aktif" : "Dasar"}
              </span>
            </div>
          </div>
          <Link
            href="/dashboard/user/billing"
            className="min-h-[40px] inline-flex items-center justify-center px-4 py-2 bg-surface-container-low border border-carbon/30 text-carbon rounded-xl text-sm font-bold hover:bg-soft-mist transition-colors w-fit"
          >
            Lihat Tagihan &amp; Paket
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Upload Play Store
              </h2>
              <IconSmartphone className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-3xl font-extrabold text-carbon tabular-nums">
              {playStoreCount}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Pesanan publikasi aplikasi aktif pada akun Anda
            </p>
          </div>
          <Link
            href="/dashboard/user/playstore-uploads"
            className="text-xs font-bold text-primary hover:underline"
          >
            Pantau status &amp; tautan aplikasi
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Modul Otomatisasi AI
              </h2>
              <IconLock className="w-4 h-4 text-on-surface-variant shrink-0" />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2.5 py-0.5 rounded-full bg-sunburst/50 border border-carbon text-xs font-bold text-carbon">
                Coming Soon
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
              WhatsApp AI CS, Konten Instagram, dan Website Bisnis segera hadir di dashboard mandiri.
            </p>
          </div>
          <Link
            href="/dashboard/user/settings"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <IconSettings className="w-3.5 h-3.5" />
            <span>Atur Keamanan Akun</span>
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
