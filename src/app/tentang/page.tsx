import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { headers } from "next/headers";
import { IconArrowRight } from "@/components/Icons";
import { sanitizeHtml } from "@/lib/sanitize";

export const revalidate = 60;

export default async function TentangPage() {
  const headersList = await headers();
  const acceptLang = headersList.get("accept-language") || "id";
  const isEn = acceptLang.toLowerCase().startsWith("en");

  let pageContent = null;
  try {
    pageContent = await prisma.pageContent.findUnique({ where: { slug: "tentang" } });
  } catch {
    // Fallback to default copy when database is unreachable during build
  }

  const title =
    isEn && pageContent?.titleEn
      ? pageContent.titleEn
      : pageContent?.titleId || "Tentang PernahGa";
  const content = isEn && pageContent?.contentEn ? pageContent.contentEn : pageContent?.contentId;

  return (
    <>
      <Navbar />
      <main className="pt-[72px] bg-background min-h-screen">
        <section className="w-full bg-paper-white border-b border-carbon px-margin-sm lg:px-margin py-space-xl">
          <div className="max-w-4xl mx-auto">
            <nav aria-label="Breadcrumb" className="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-2">
              <Link href="/" className="hover:text-carbon">Beranda</Link>
              <span>/</span>
              <span className="text-carbon font-bold">Tentang Kami</span>
            </nav>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-[52px] md:leading-[1.06] text-carbon uppercase tracking-tight">
              {title}
            </h1>
          </div>
        </section>

        <section className="w-full px-margin-sm lg:px-margin py-space-xl">
          <div className="max-w-4xl mx-auto">
            <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 md:p-10">
              <div className="prose max-w-[68ch] text-on-surface prose-p:leading-[1.75] prose-headings:text-carbon">
                {content ? (
                  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }} />
                ) : (
                  <p>
                    PernahGa adalah platform asisten AI terpadu yang membantu UMKM dan profesional di Indonesia mengotomasi layanan pelanggan WhatsApp, menjadwalkan konten Instagram, serta mengelola website bisnis secara efisien.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/#harga"
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 bg-carbon text-paper-white font-label-md text-label-md rounded-full border border-carbon shadow-[3px_3px_0px_#ffd731] hover:bg-primary hover:border-primary transition-colors"
              >
                <span>Lihat Paket Layanan</span>
                <IconArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog"
                className="min-h-[46px] inline-flex items-center px-6 py-3 bg-paper-white text-carbon font-label-md text-label-md rounded-full border border-carbon hover:bg-soft-mist transition-colors"
              >
                Baca Artikel Bisnis
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
