import prisma from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { IconArrowRight, IconSearch } from "@/components/Icons";

const CATEGORY_BG: Record<string, string> = {
  "WhatsApp Marketing": "bg-lavender",
  "Instagram Growth": "bg-sunburst",
  "AI untuk Bisnis": "bg-mint-pop",
  "Studi Kasus UMKM": "bg-sky-wash",
  "Strategi Bisnis": "bg-lavender",
  "Tips & Trik": "bg-sunburst",
};

function formatDateId(date: Date) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const revalidate = 60;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const kategori = sp.kategori || "";
  const q = sp.q || "";

  let posts: Awaited<ReturnType<typeof prisma.blogPost.findMany>> = [];
  try {
    posts = await prisma.blogPost.findMany({
      where: {
        published: true,
        ...(kategori ? { category: kategori } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
                { tags: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    // Render empty state cleanly when database is unavailable
  }

  const featured = posts[0] ?? null;
  const rest = posts.slice(1);
  const allCategories = Object.keys(CATEGORY_BG);

  return (
    <>
      <Navbar />
      <main className="pt-[72px] w-full bg-background min-h-[calc(100vh-16rem)]">
        {/* Masthead */}
        <section className="w-full px-margin-sm md:px-margin py-space-xl border-b border-carbon bg-paper-white">
          <div className="max-w-7xl mx-auto flex flex-col items-start gap-5">
            <h1 className="font-display-lg text-[40px] leading-[1.04] md:text-[56px] text-carbon uppercase tracking-[-0.02em] max-w-4xl">
              Strategi Praktis &amp; Wawasan Otomasi Bisnis UMKM
            </h1>

            <p className="font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-[64ch]">
              Panduan aplikatif untuk meningkatkan konversi WhatsApp, menjaga konsistensi konten Instagram, dan menerapkan AI secara efisien pada operasional harian.
            </p>

            {/* Search bar */}
            <form
              method="GET"
              className="w-full max-w-2xl flex items-center bg-paper-white border border-carbon rounded-full p-1.5"
            >
              <label htmlFor="blog-search" className="sr-only">
                Cari artikel blog
              </label>
              <div className="pl-3.5 pr-2 text-on-surface-variant">
                <IconSearch className="w-5 h-5" />
              </div>
              <input
                id="blog-search"
                name="q"
                defaultValue={q}
                className="w-full bg-transparent font-body-md text-[16px] text-carbon placeholder:text-on-surface-variant/70 focus:outline-none py-2"
                placeholder="Cari topik: WhatsApp API, copywriting Instagram, otomasi..."
              />
              <button
                className="shrink-0 min-h-[40px] bg-carbon text-paper-white font-label-md text-label-sm px-5 py-2 rounded-full hover:bg-primary transition-colors"
                type="submit"
              >
                Cari
              </button>
            </form>

            {/* Category filter */}
            <nav aria-label="Kategori artikel" className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/blog"
                className={`min-h-[38px] inline-flex items-center px-4 py-1.5 rounded-full border border-carbon font-label-sm text-label-sm transition-colors ${
                  !kategori
                    ? "bg-carbon text-paper-white font-bold"
                    : "bg-paper-white text-carbon hover:bg-soft-mist"
                }`}
              >
                Semua Topik
              </Link>
              {allCategories.map((cat) => {
                const bgClass = CATEGORY_BG[cat] || "bg-sky-wash";
                const active = kategori === cat;
                return (
                  <Link
                    key={cat}
                    href={`/blog?kategori=${encodeURIComponent(cat)}`}
                    className={`min-h-[38px] inline-flex items-center px-4 py-1.5 rounded-full border border-carbon font-label-sm text-label-sm text-carbon transition-colors ${bgClass} ${
                      active ? "ring-2 ring-carbon ring-offset-2 font-bold" : "opacity-90 hover:opacity-100"
                    }`}
                  >
                    {cat}
                  </Link>
                );
              })}
            </nav>
          </div>
        </section>

        {posts.length === 0 ? (
          <section className="w-full px-margin-sm md:px-margin py-space-2xl">
            <div className="max-w-3xl mx-auto text-center bg-paper-white border border-carbon/20 rounded-2xl p-space-xl">
              <h2 className="font-headline-sm text-headline-sm text-carbon mb-2">
                Belum ada artikel yang cocok
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-6">
                Tidak ditemukan artikel{q ? ` untuk kata kunci "${q}"` : ""}
                {kategori ? ` pada kategori "${kategori}"` : ""}.
              </p>
              <Link
                href="/blog"
                className="min-h-[44px] inline-flex items-center px-6 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md hover:bg-primary transition-colors"
              >
                Lihat Semua Artikel
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Featured Editorial Lead */}
            {featured && !q && !kategori && (
              <section className="w-full px-margin-sm md:px-margin pt-space-xl">
                <div className="max-w-7xl mx-auto">
                  <Link href={`/blog/${featured.slug}`} className="block group">
                    <article className="bg-paper-white border border-carbon rounded-[24px] overflow-hidden transition-colors hover:bg-surface-container-low/40">
                      <div
                        className={`grid grid-cols-1 ${
                          featured.imageUrl ? "lg:grid-cols-12" : ""
                        }`}
                      >
                        {featured.imageUrl && (
                          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-carbon/20 bg-surface-container-low">
                            <img
                              src={featured.imageUrl}
                              alt={featured.imageAlt || featured.title}
                              className="w-full h-64 lg:h-full object-cover"
                            />
                          </div>
                        )}

                        <div
                          className={`${
                            featured.imageUrl ? "lg:col-span-7" : ""
                          } p-6 md:p-10 flex flex-col justify-between`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5 mb-4">
                              <span className="px-3 py-1 rounded-full border border-carbon bg-sunburst text-carbon font-label-sm text-label-sm uppercase tracking-wider font-bold">
                                Artikel Unggulan
                              </span>
                              <span
                                className={`${
                                  CATEGORY_BG[featured.category] || "bg-sky-wash"
                                } text-carbon font-label-sm text-label-sm px-3 py-1 rounded-full border border-carbon uppercase tracking-wider`}
                              >
                                {featured.category}
                              </span>
                            </div>

                            <h2 className="font-headline-lg text-headline-lg-mobile md:text-[42px] md:leading-[1.08] text-carbon group-hover:text-primary transition-colors tracking-tight max-w-4xl mb-3">
                              {featured.title}
                            </h2>

                            <p className="font-body-md text-body-md text-on-surface-variant max-w-[68ch] mb-6 line-clamp-3">
                              {featured.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-carbon/15 text-sm text-on-surface-variant">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                              <span className="font-bold text-carbon">{featured.author}</span>
                              <span>{formatDateId(featured.createdAt)}</span>
                              <span className="tabular-nums">{featured.readMinutes} menit baca</span>
                            </div>
                            <span className="inline-flex items-center gap-1.5 font-label-md text-label-sm text-primary font-bold">
                              Baca Artikel
                              <IconArrowRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Link>
                </div>
              </section>
            )}

            {/* Article Directory */}
            <section className="w-full px-margin-sm md:px-margin py-space-xl">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between pb-3 border-b border-carbon mb-6">
                  <h2 className="font-headline-md text-headline-md text-carbon tracking-tight">
                    {q ? `Hasil pencarian: "${q}"` : kategori ? kategori : "Artikel Terbaru"}
                  </h2>
                  <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                    {posts.length} artikel
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(q || kategori ? posts : rest).map((post) => {
                    const bgClass = CATEGORY_BG[post.category] || "bg-sky-wash";
                    return (
                      <Link key={post.id} href={`/blog/${post.slug}`} className="group block h-full">
                        <article className="bg-paper-white border border-carbon/25 hover:border-carbon rounded-2xl overflow-hidden flex flex-col justify-between transition-colors h-full">
                          <div>
                            {post.imageUrl && (
                              <div className="aspect-[16/9] w-full bg-surface-container-low border-b border-carbon/15 overflow-hidden">
                                <img
                                  src={post.imageUrl}
                                  alt={post.imageAlt || post.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                />
                              </div>
                            )}

                            <div className="p-6 flex flex-col items-start gap-3">
                              <span
                                className={`${bgClass} text-carbon font-label-sm px-3 py-1 rounded-full border border-carbon text-[11px] uppercase tracking-wider font-bold`}
                              >
                                {post.category}
                              </span>
                              <h3 className="font-headline-sm text-headline-sm text-carbon group-hover:text-primary transition-colors leading-snug">
                                {post.title}
                              </h3>
                              <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">
                                {post.summary}
                              </p>
                            </div>
                          </div>

                          <div className="px-6 pb-5 pt-3 border-t border-carbon/15 flex items-center justify-between text-xs text-on-surface-variant">
                            <span className="tabular-nums">
                              {formatDateId(post.createdAt)} · {post.readMinutes} mnt
                            </span>
                            <span className="font-bold text-carbon group-hover:text-primary inline-flex items-center gap-1">
                              Baca
                              <IconArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </article>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
