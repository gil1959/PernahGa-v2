import prisma from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const CATEGORY_COLORS: Record<string, string> = {
  "WhatsApp Marketing": "lavender",
  "Instagram Growth": "sunburst",
  "AI untuk Bisnis": "mint-pop",
  "Studi Kasus UMKM": "sky-wash",
  "Strategi Bisnis": "lavender",
  "Tips & Trik": "sunburst",
};

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Artikel Tidak Ditemukan" };

  return {
    title: post.seoTitle || post.title,
    description: post.metaDescription || post.summary,
    keywords: post.metaKeywords || undefined,
    openGraph: {
      title: post.socialTitle || post.seoTitle || post.title,
      description: post.socialDesc || post.metaDescription || post.summary,
      type: "article",
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const post = await prisma.blogPost.findUnique({ where: { slug, published: true } });
  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { published: true, category: post.category, NOT: { slug } },
    take: 3,
    orderBy: { createdAt: "desc" },
    select: { slug: true, title: true, summary: true, category: true, readMinutes: true },
  });

  const tags = post.tags ? post.tags.split(",").map(t => t.trim()).filter(Boolean) : [];
  const dateStr = new Date(post.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const colorClass = CATEGORY_COLORS[post.category] || "sky-wash";

  return (
    <>
      <Navbar />
      <main className="pt-20 w-full bg-surface min-h-screen">

        {/* BREADCRUMB */}
        <div className="w-full px-margin-sm md:px-margin py-space-sm border-b border-carbon bg-paper-white">
          <div className="max-w-7xl mx-auto flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant">
            <Link href="/" className="hover:text-carbon transition-colors">Beranda</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-carbon transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-carbon truncate max-w-xs">{post.title}</span>
          </div>
        </div>

        {/* HERO BANNER */}
        <section className={`w-full bg-${colorClass} border-b border-carbon`}>
          <div className="max-w-7xl mx-auto px-margin-sm md:px-margin py-space-xl">
            <div className="flex flex-col items-start gap-space-md max-w-4xl">
              <span className={`inline-block px-space-md py-1.5 rounded-full border border-carbon bg-paper-white font-label-sm text-label-sm text-carbon uppercase tracking-wider shadow-[2px_2px_0px_#000]`}>
                {post.category}
              </span>
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-carbon uppercase tracking-tight leading-tight">
                {post.title}
              </h1>
              <p className="font-body-lg text-body-lg text-carbon/80 max-w-3xl">{post.summary}</p>

              <div className="flex flex-wrap items-center gap-gutter pt-space-sm border-t border-carbon/30 w-full">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-full bg-paper-white border border-carbon flex items-center justify-center font-bold text-sm text-carbon">PG</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md text-carbon">{post.author}</span>
                    <span className="font-label-sm text-[11px] text-carbon/70">Kontributor PernahGa</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-md text-carbon/80 font-label-sm text-label-sm">
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect height="18" rx="2" ry="2" width="18" x="3" y="4"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
                    </svg>
                    {dateStr}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                    {post.readMinutes} menit baca
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <section className="w-full px-margin-sm md:px-margin py-space-xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">

            {/* ARTICLE BODY */}
            <article className="lg:col-span-8">
              <div className="bg-paper-white border border-carbon rounded-lg shadow-[4px_4px_0px_#000] p-space-lg md:p-space-xl">
                <div
                  className="prose prose-carbon max-w-none
                    prose-headings:font-black prose-headings:text-carbon prose-headings:uppercase prose-headings:tracking-tight
                    prose-h2:font-headline-lg prose-h2:text-headline-lg prose-h2:border-b prose-h2:border-carbon/20 prose-h2:pb-space-sm prose-h2:mt-space-xl prose-h2:mb-space-md
                    prose-h3:font-headline-sm prose-h3:text-headline-sm prose-h3:mt-space-lg prose-h3:mb-space-sm
                    prose-p:font-body-md prose-p:text-body-md prose-p:text-on-surface-variant prose-p:leading-relaxed prose-p:mb-space-md
                    prose-strong:text-carbon prose-strong:font-bold
                    prose-ul:list-disc prose-ul:pl-space-lg prose-ul:space-y-space-xs prose-ul:mb-space-md
                    prose-ol:list-decimal prose-ol:pl-space-lg prose-ol:space-y-space-xs prose-ol:mb-space-md
                    prose-li:font-body-md prose-li:text-body-md prose-li:text-on-surface-variant
                    prose-blockquote:border-l-4 prose-blockquote:border-carbon prose-blockquote:pl-space-md prose-blockquote:py-space-sm prose-blockquote:bg-surface prose-blockquote:rounded-r-lg prose-blockquote:italic prose-blockquote:text-on-surface-variant prose-blockquote:my-space-lg
                    prose-a:text-carbon prose-a:underline prose-a:font-semibold hover:prose-a:text-primary"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />
              </div>

              {/* Tags */}
              {tags.length > 0 && (
                <div className="mt-space-lg flex flex-wrap items-center gap-space-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Tags:</span>
                  {tags.map(tag => (
                    <Link key={tag} href={`/blog?q=${encodeURIComponent(tag)}`}
                      className="px-space-sm py-1 rounded-full border border-carbon bg-paper-white text-carbon font-label-sm text-label-sm text-[11px] uppercase tracking-wide shadow-[1px_1px_0px_#000] hover:bg-carbon hover:text-paper-white transition-colors">
                      {tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* Navigation */}
              <div className="mt-space-lg flex items-center justify-between">
                <Link href="/blog"
                  className="inline-flex items-center gap-2 px-space-lg py-2.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-md shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-y-0.5 transition-all">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/>
                  </svg>
                  Kembali ke Blog
                </Link>
                <Link href="/register"
                  className="inline-flex items-center gap-2 px-space-lg py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-md shadow-[3px_3px_0px_rgba(0,0,0,0.2)] hover:shadow-none hover:translate-y-0.5 transition-all">
                  Coba PernahGa Gratis
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/>
                  </svg>
                </Link>
              </div>
            </article>

            {/* SIDEBAR */}
            <aside className="lg:col-span-4 flex flex-col gap-space-lg lg:sticky lg:top-24">

              {/* CTA Box */}
              <div className={`bg-${colorClass} border border-carbon rounded-lg p-space-lg shadow-[4px_4px_0px_#000]`}>
                <h3 className="font-headline-sm text-headline-sm text-carbon tracking-tight mb-space-sm">Otomasi Bisnis UMKM Lo Sekarang</h3>
                <p className="font-body-sm text-body-sm text-carbon/80 mb-space-md">WA CS AI, IG Autopost, dan Website Kustom dalam satu platform. Mulai gratis, tanpa kartu kredit.</p>
                <Link href="/register"
                  className="w-full flex items-center justify-center gap-2 px-space-lg py-3 rounded-full bg-carbon text-paper-white font-label-md text-label-md border border-carbon shadow-[3px_3px_0px_rgba(0,0,0,0.2)] hover:shadow-none transition-all">
                  Daftar Gratis Sekarang
                </Link>
              </div>

              {/* Related Articles */}
              {related.length > 0 && (
                <div className="bg-paper-white border border-carbon rounded-lg shadow-[3px_3px_0px_#000] overflow-hidden">
                  <div className="px-space-lg py-space-md border-b border-carbon">
                    <h3 className="font-headline-sm text-headline-sm text-carbon tracking-tight">Artikel Terkait</h3>
                  </div>
                  <div className="divide-y divide-carbon/10">
                    {related.map(r => (
                      <Link key={r.slug} href={`/blog/${r.slug}`}
                        className="block px-space-lg py-space-md hover:bg-surface transition-colors group">
                        <span className={`inline-block px-2 py-0.5 rounded-full border border-carbon bg-${CATEGORY_COLORS[r.category] || "sky-wash"} font-label-sm text-[10px] text-carbon uppercase tracking-wide mb-1`}>
                          {r.category}
                        </span>
                        <h4 className="font-label-lg text-label-lg text-carbon group-hover:text-primary transition-colors leading-snug">{r.title}</h4>
                        <p className="font-body-sm text-[12px] text-on-surface-variant mt-1 line-clamp-2">{r.summary}</p>
                        <span className="font-label-sm text-[11px] text-on-surface-variant mt-1 block">{r.readMinutes} menit baca</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Category Links */}
              <div className="bg-paper-white border border-carbon rounded-lg shadow-[3px_3px_0px_#000] overflow-hidden">
                <div className="px-space-lg py-space-md border-b border-carbon">
                  <h3 className="font-headline-sm text-headline-sm text-carbon tracking-tight">Jelajahi Topik</h3>
                </div>
                <div className="p-space-md flex flex-wrap gap-space-xs">
                  {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
                    <Link key={cat} href={`/blog?kategori=${encodeURIComponent(cat)}`}
                      className={`px-space-sm py-1.5 rounded-full border border-carbon bg-${color} text-carbon font-label-sm text-[11px] uppercase tracking-wide shadow-[1px_1px_0px_#000] hover:shadow-none hover:translate-y-0.5 transition-all`}>
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
