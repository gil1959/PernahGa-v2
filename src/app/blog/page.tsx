import prisma from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

const CATEGORY_COLORS: Record<string, string> = {
  "WhatsApp Marketing": "lavender",
  "Instagram Growth": "sunburst",
  "AI untuk Bisnis": "mint-pop",
  "Studi Kasus UMKM": "sky-wash",
  "Strategi Bisnis": "lavender",
  "Tips & Trik": "sunburst",
};

function timeAgo(date: Date) {
  const d = new Date(date);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export const revalidate = 60;

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ kategori?: string; q?: string }> }) {
  const sp = await searchParams;
  const kategori = sp.kategori || "";
  const q = sp.q || "";

  const posts = await prisma.blogPost.findMany({
    where: {
      published: true,
      ...(kategori ? { category: kategori } : {}),
      ...(q ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { summary: { contains: q, mode: "insensitive" } },
          { tags: { contains: q, mode: "insensitive" } },
        ]
      } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const featured = posts[0] ?? null;
  const rest = posts.slice(1);
  const allCategories = Object.keys(CATEGORY_COLORS);

  return (
    <>
      <Navbar />
      <main className="pt-20 w-full bg-surface min-h-[calc(100vh-20rem)]">
        <div className="flex flex-col w-full">

          {/* HERO */}
          <section className="w-full px-margin-sm md:px-margin py-space-xl border-b border-carbon bg-paper-white relative overflow-hidden">
            <div className="w-full max-w-7xl mx-auto flex flex-col items-start gap-space-md">
              <div className="inline-flex items-center gap-2 bg-mint-pop border border-carbon px-space-md py-1.5 rounded-full shadow-[2px_2px_0px_#000000]">
                <svg className="w-4 h-4 text-carbon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                <span className="font-label-sm text-label-sm text-carbon uppercase tracking-wider">Wawasan Bisnis &amp; Edukasi Pasar</span>
              </div>

              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-carbon uppercase tracking-tight max-w-5xl my-space-md md:my-space-lg leading-tight">
                Strategi Praktis &amp; Wawasan Otomasi Bisnis UMKM
              </h1>

              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
                Kupas tuntas strategi meningkatkan konversi WhatsApp, konsistensi konten Instagram, dan implementasi kecerdasan buatan untuk menghemat ratusan jam kerja setiap bulan.
              </p>

              <div className="w-full max-w-2xl mt-space-sm relative">
                <form method="GET" className="flex items-center w-full bg-paper-white border border-carbon rounded-full p-1.5 shadow-[3px_3px_0px_#000000] focus-within:shadow-[4px_4px_0px_#000000] transition-shadow">
                  <div className="pl-4 pr-2 text-carbon">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" />
                    </svg>
                  </div>
                  <input name="q" defaultValue={q}
                    className="w-full bg-transparent font-body-md text-body-md text-carbon placeholder:text-outline focus:outline-none py-2"
                    placeholder="Cari topik: WhatsApp API, copywriting Instagram, prompt AI..." />
                  <button className="shrink-0 bg-carbon text-paper-white font-label-md text-label-md px-space-lg py-2.5 rounded-full border border-carbon hover:bg-on-surface-variant transition-colors" type="submit">
                    Cari
                  </button>
                </form>
              </div>

              <div className="flex flex-wrap items-center gap-space-xs pt-space-sm">
                <Link href="/blog"
                  className={`px-space-md py-2 rounded-full border border-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:-translate-y-0.5 transition-all ${!kategori ? "bg-carbon text-paper-white" : "bg-paper-white text-carbon hover:bg-surface-container"}`}>
                  Semua Topik
                </Link>
                {allCategories.map(cat => (
                  <Link key={cat} href={`/blog?kategori=${encodeURIComponent(cat)}`}
                    className={`px-space-md py-2 rounded-full border border-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000000] hover:-translate-y-0.5 transition-all bg-${CATEGORY_COLORS[cat]} ${kategori === cat ? "ring-2 ring-carbon ring-offset-1" : ""} text-carbon`}>
                    {cat}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {posts.length === 0 ? (
            <section className="w-full px-margin-sm md:px-margin py-space-xl">
              <div className="max-w-7xl mx-auto text-center py-space-xl">
                <p className="font-headline-sm text-headline-sm text-carbon">Belum ada artikel{q ? ` untuk "${q}"` : ""}{kategori ? ` di kategori "${kategori}"` : ""}.</p>
                <Link href="/blog" className="mt-space-md inline-block px-space-xl py-3 rounded-full border border-carbon bg-carbon text-paper-white font-label-lg text-label-lg shadow-[3px_3px_0px_#000]">Lihat Semua Artikel</Link>
              </div>
            </section>
          ) : (
            <>
              {featured && !q && !kategori && (
                <section className="w-full px-margin-sm md:px-margin py-space-xl bg-surface">
                  <div className="w-full max-w-7xl mx-auto">
                    <Link href={`/blog/${featured.slug}`}>
                      <article className="w-full bg-paper-white border border-carbon rounded-lg p-space-lg md:p-space-xl shadow-[4px_4px_0px_#000000] flex flex-col lg:flex-row gap-space-xl items-center group hover:shadow-[6px_6px_0px_#000] transition-all">
                        <div className="flex-1 flex flex-col items-start gap-space-md">
                          <div className="flex flex-wrap items-center gap-space-xs">
                            <span className="inline-flex items-center gap-1.5 bg-sunburst text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                              Artikel Unggulan
                            </span>
                            <span className={`bg-${CATEGORY_COLORS[featured.category] || "sky-wash"} text-carbon font-label-sm text-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider`}>
                              {featured.category}
                            </span>
                          </div>
                          <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-carbon group-hover:text-primary transition-colors tracking-tight leading-tight">
                            {featured.title}
                          </h2>
                          <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3">{featured.summary}</p>
                          <div className="flex flex-wrap items-center gap-gutter text-on-surface-variant font-label-md text-label-md pt-space-xs border-t border-carbon/10 w-full">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-lavender border border-carbon flex items-center justify-center font-bold text-xs text-carbon">PG</span>
                              <span className="text-carbon font-bold">{featured.author}</span>
                            </div>
                            <span className="text-body-sm">{timeAgo(featured.createdAt)}</span>
                            <span className="text-body-sm">{featured.readMinutes} menit baca</span>
                            <span className="ml-auto inline-flex items-center gap-1.5 text-carbon font-label-md text-label-md group-hover:translate-x-1 transition-transform">
                              Baca Selengkapnya
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" viewBox="0 0 24 24">
                                <line x1="5" x2="19" y1="12" y2="12" /><polyline points="12 5 19 12 12 19" />
                              </svg>
                            </span>
                          </div>
                        </div>
                        <div className={`w-full lg:w-[380px] shrink-0 h-52 bg-${CATEGORY_COLORS[featured.category] || "sky-wash"} border border-carbon rounded-lg flex items-center justify-center`}>
                          <div className="text-center px-space-lg">
                            <span className="font-display-lg text-5xl text-carbon font-black uppercase tracking-tighter leading-none block">{featured.category.split(" ").slice(0, 2).join(" ")}</span>
                            <span className="font-label-md text-label-md text-carbon uppercase tracking-widest block mt-2">{featured.readMinutes} Menit Baca</span>
                          </div>
                        </div>
                      </article>
                    </Link>
                  </div>
                </section>
              )}

              <section className="w-full px-margin-sm md:px-margin py-space-xl bg-surface">
                <div className="w-full max-w-7xl mx-auto">
                  <div className="flex items-center justify-between pb-space-sm border-b border-carbon mb-space-lg">
                    <h3 className="font-headline-md text-headline-md text-carbon tracking-tight">
                      {q ? `Hasil: "${q}"` : kategori ? kategori : "Artikel Edukasi Terkini"}
                    </h3>
                    <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-space-sm py-1 rounded-full border border-carbon">
                      {posts.length} Artikel
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
                    {(q || kategori ? posts : rest).map(post => (
                      <Link key={post.id} href={`/blog/${post.slug}`}>
                        <article className="bg-paper-white border border-carbon rounded-lg p-space-lg flex flex-col justify-between shadow-[3px_3px_0px_#000000] hover:translate-y-[-3px] hover:shadow-[5px_5px_0px_#000000] transition-all h-full">
                          <div className="flex flex-col items-start gap-space-sm">
                            <span className={`bg-${CATEGORY_COLORS[post.category] || "sky-wash"} text-carbon font-label-sm px-space-sm py-1 rounded-full border border-carbon uppercase tracking-wider text-[11px]`}>
                              {post.category}
                            </span>
                            <div className={`w-full h-32 bg-${CATEGORY_COLORS[post.category] || "sky-wash"} border border-carbon rounded-DEFAULT flex items-center justify-center`}>
                              <span className="font-black uppercase tracking-tighter text-2xl text-carbon px-4 text-center leading-none">{post.title.split(" ").slice(0, 3).join(" ")}</span>
                            </div>
                            <h4 className="font-headline-sm text-headline-sm text-carbon leading-snug">{post.title}</h4>
                            <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3">{post.summary}</p>
                          </div>
                          <div className="flex items-center justify-between pt-space-md mt-space-md border-t border-carbon/15 w-full">
                            <span className="text-xs text-on-surface-variant font-label-sm">{post.readMinutes} menit baca</span>
                            <span className="font-label-sm text-label-sm text-carbon flex items-center gap-1">
                              Baca
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                                <line x1="5" x2="19" y1="12" y2="12" /><polyline points="12 5 19 12 12 19" />
                              </svg>
                            </span>
                          </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
