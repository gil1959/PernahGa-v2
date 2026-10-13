import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { headers } from "next/headers";

export const revalidate = 60;

export default async function TentangPage() {
  const pageContent = await prisma.pageContent.findUnique({ where: { slug: "tentang" } });
  
  const headersList = await headers();
  const acceptLang = headersList.get('accept-language') || 'id';
  const isEn = acceptLang.toLowerCase().startsWith('en');

  const title = isEn && pageContent?.titleEn ? pageContent.titleEn : (pageContent?.titleId || "Tentang PernahGa");
  const content = isEn && pageContent?.contentEn ? pageContent.contentEn : pageContent?.contentId;

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-space-2xl bg-soft-mist min-h-screen">
        <div className="max-w-4xl mx-auto px-margin-sm lg:px-margin">
          
          <div className="mb-space-xl">
            <span className="inline-block px-space-md py-space-xs rounded-full border border-carbon bg-mint-pop text-carbon font-label-sm font-bold w-fit mb-4">PERUSAHAAN</span>
            <h1 className="font-heading-2xl text-heading-2xl text-carbon mb-6">
              {title}
            </h1>
          </div>

          <div className="bg-paper-white border border-carbon rounded-2xl p-space-xl shadow-[4px_4px_0px_#000000] prose max-w-none">
            {content ? (
              <div dangerouslySetInnerHTML={{ __html: content }} />
            ) : (
              <>
                <p className="mb-4">
                  PernahGa adalah platform AI all-in-one yang didedikasikan untuk membantu UMKM dan profesional di Indonesia mendigitalkan proses bisnis mereka secara efisien.
                </p>
              </>
            )}
          </div>

          <div className="mt-space-xl text-center">
            <Link href="/register" className="inline-block px-space-lg py-space-sm bg-carbon text-paper-white font-bold rounded-full border border-carbon shadow-[2px_2px_0px_#000000] hover:-translate-y-1 transition-transform">
              Coba Gratis Sekarang
            </Link>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
}