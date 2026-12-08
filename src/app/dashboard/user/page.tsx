import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconActivity, IconArrowRight, IconMessageSquare, IconReceipt } from "@/components/Icons";

export default async function UserDashboard() {
  const sessionUser = await getUserFromSession();

  if (!sessionUser) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.userId },
    include: { business: true },
  });

  if (!user) redirect("/login");

  const plan = user.business?.plan || "FREE";

  return (
    <main className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-carbon/15 pb-5">
        <div>
          <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
            Ringkasan Bisnis
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {user.business?.name || user.name} · Pantau status paket, kuota pesan, dan aktivasi Pega.
          </p>
        </div>
        <Link
          href="/dashboard/user/wa-cs"
          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors self-start sm:self-auto"
        >
          <span>Atur WhatsApp CS</span>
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
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-carbon tracking-tight">{plan}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-mint-pop border border-carbon text-xs font-bold text-carbon">
                Aktif
              </span>
            </div>
          </div>
          <Link
            href="/dashboard/user/billing"
            className="min-h-[40px] inline-flex items-center justify-center px-4 py-2 bg-surface-container-low border border-carbon/30 text-carbon rounded-xl text-sm font-bold hover:bg-soft-mist transition-colors w-fit"
          >
            Kelola Paket
          </Link>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Pesan WhatsApp AI
              </h2>
              <IconMessageSquare className="w-4 h-4 text-primary shrink-0" />
            </div>
            <p className="text-3xl font-extrabold text-carbon tabular-nums">0 / 500</p>
          </div>
          <p className="text-xs text-on-surface-variant">
            Kuota pemakaian percakapan bulan berjalan
          </p>
        </div>

        <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-label-sm text-xs text-on-surface-variant uppercase tracking-wider">
                Status AI Pega
              </h2>
              <IconActivity className="w-4 h-4 text-primary shrink-0" />
            </div>
            <div className="flex items-center gap-2.5 mt-1">
              <span className="w-3 h-3 rounded-full bg-error border border-carbon shrink-0" aria-hidden="true" />
              <span className="font-bold text-lg text-carbon">Belum Terhubung</span>
            </div>
          </div>
          <Link
            href="/dashboard/user/wa-cs"
            className="text-xs font-bold text-primary hover:underline"
          >
            Hubungkan WhatsApp di menu WA CS
          </Link>
        </div>
      </div>

      <div className="bg-sunburst/20 border border-carbon rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1">
            Lengkapi Profil &amp; Katalog Bisnis
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[60ch]">
            Pastikan nama bisnis dan informasi kontak Anda akurat sebelum mengaktifkan layanan pelanggan otomatis.
          </p>
        </div>
        <Link
          href="/dashboard/user/settings"
          className="min-h-[42px] shrink-0 inline-flex items-center justify-center px-5 py-2.5 bg-paper-white border border-carbon text-carbon font-label-md text-label-sm rounded-full hover:bg-carbon hover:text-paper-white transition-colors"
        >
          Lengkapi Profil
        </Link>
      </div>
    </main>
  );
}
