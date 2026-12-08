import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { IconArrowLeft, IconArrowRight } from "@/components/Icons";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-14rem)] pt-[72px] bg-background flex items-center justify-center px-margin-sm md:px-margin py-space-2xl">
        <div className="max-w-xl w-full bg-paper-white border border-carbon rounded-[28px] p-space-xl md:p-space-2xl text-center">
          <p className="font-display-xl text-[72px] md:text-[96px] leading-none text-carbon tracking-tight mb-4">
            404
          </p>
          <h1 className="font-headline-md text-headline-md text-carbon mb-3">
            Halaman tidak ditemukan
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mb-8 max-w-md mx-auto">
            Tautan yang Anda buka mungkin telah dipindahkan atau alamatnya tidak tersedia. Kembali ke beranda atau jelajahi panduan bisnis kami.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
            >
              <IconArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </Link>
            <Link
              href="/blog"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md hover:bg-soft-mist transition-colors"
            >
              Baca Blog UMKM
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
