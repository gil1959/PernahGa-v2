import Link from "next/link";
import { IconArrowLeft, IconLock, IconMessageSquare } from "@/components/Icons";

type Props = {
  title: string;
  description: string;
};

export default function ComingSoonFeatureCard({ title, description }: Props) {
  return (
    <main className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link
          href="/dashboard/user"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline mb-3"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Ringkasan Bisnis
        </Link>
        <h1 className="font-headline-md text-[28px] text-carbon tracking-tight">
          {title}
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
          {description}
        </p>
      </div>

      <div className="bg-paper-white border border-carbon/20 rounded-2xl p-8 flex flex-col items-start gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-sunburst/45 border border-carbon flex items-center justify-center text-carbon">
            <IconLock className="w-5 h-5" />
          </div>
          <span className="px-3 py-1 rounded-full bg-soft-mist border border-carbon/30 text-xs font-bold uppercase tracking-wider text-carbon">
            Coming Soon
          </span>
        </div>

        <div>
          <h2 className="font-headline-sm text-headline-sm text-carbon mb-1.5">
            Fitur Ini Sedang Dalam Tahap Persiapan
          </h2>
          <p className="font-body-sm text-sm text-on-surface-variant max-w-[58ch] leading-relaxed">
            Akses mandiri untuk modul {title} akan segera dibuka pada pembaruan berikutnya.
            Apabila paket Anda mencakup layanan ini, tim kami tetap mendampingi proses aktivasi secara langsung melalui WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/dashboard/user"
            className="min-h-[42px] inline-flex items-center px-5 py-2 rounded-xl bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
          >
            Kembali ke Ringkasan
          </Link>
          <Link
            href="/dashboard/user/playstore-uploads"
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl border border-carbon bg-paper-white text-carbon font-label-md text-label-sm hover:bg-soft-mist transition-colors"
          >
            <IconMessageSquare className="w-4 h-4" />
            <span>Lihat Status Upload Aplikasi</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
