import { getUserFromSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { IconArrowLeft, IconReceipt } from "@/components/Icons";

export default async function UserBillingPage() {
  const session = await getUserFromSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { business: true },
  });

  const plan = user?.business?.plan || "FREE";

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
          Tagihan &amp; Paket Langganan
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          Pantau status paket aktif Anda dan ajukan peningkatan paket kapan saja.
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-carbon/15">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-sunburst border border-carbon flex items-center justify-center text-carbon">
              <IconReceipt className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                Paket Saat Ini
              </p>
              <p className="font-headline-sm text-headline-sm text-carbon">{plan}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-mint-pop/40 border border-carbon text-xs font-bold text-carbon">
            Aktif
          </span>
        </div>

        <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[60ch]">
          Riwayat invoice otomatis akan muncul di sini setelah pembayaran berlangganan pertama diproses. Untuk upgrade paket Starter, Pro, atau Enterprise lebih cepat, hubungi tim dukungan kami.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="https://wa.me/6281538724063"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] inline-flex items-center px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
          >
            Upgrade Paket via WhatsApp
          </a>
          <Link
            href="/#harga"
            className="min-h-[42px] inline-flex items-center px-5 py-2 rounded-xl border border-carbon bg-paper-white text-carbon font-label-md text-label-sm hover:bg-soft-mist transition-colors"
          >
            Bandingkan Fitur Paket
          </Link>
        </div>
      </div>
    </main>
  );
}
