import prisma from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { IconArrowLeft, IconArrowRight, IconCalendar, IconClock } from "@/components/Icons";
import { sanitizeHtml } from "@/lib/sanitize";
import { parseBlogGallery, toAbsoluteImageUrl } from "@/lib/blog-media";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pernahga.com").replace(/\/+$/, "");

const CATEGORY_BG: Record<string, string> = {
  "WhatsApp Marketing": "bg-lavender",
  "Instagram Growth": "bg-sunburst",
  "AI untuk Bisnis": "bg-mint-pop",
  "Studi Kasus UMKM": "bg-sky-wash",
  "Strategi Bisnis": "bg-lavender",
  "Tips & Trik": "bg-sunburst",
};

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Artikel Tidak Ditemukan" };

  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;
  const chosenImage = post.seoImageUrl || post.imageUrl || "/favicon.png";
  const absoluteImageUrl = toAbsoluteImageUrl(chosenImage, SITE_URL);
  const imageAlt = post.seoImageAlt || post.imageAlt || post.title;
  const ogTitle = post.socialTitle || post.seoTitle || post.title;
  const ogDesc = post.socialDesc || post.metaDescription || post.summary;
  const tags = post.tags
    ? post.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : undefined;

  return {
    title: post.seoTitle || post.title,
    description: post.metaDescription || post.summary,
    keywords: post.metaKeywords || undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: post.published,
      follow: post.published,
      googleBot: {
        index: post.published,
        follow: post.published,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDesc,
      url: canonicalUrl,
      siteName: "PernahGa",
      locale: "id_ID",
      type: "article",
      publishedTime: post.createdAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author],
      section: post.category,
      tags,
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDesc,
      images: [{ url: absoluteImageUrl, alt: imageAlt }],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await prisma.blogPost.findUnique({ where: { slug, published: true } });
  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { published: true, category: post.category, NOT: { slug } },
    take: 3,
    orderBy: { createdAt: "desc" },
    select: {
      slug: true,
      title: true,
      summary: true,
      category: true,
      readMinutes: true,
      imageUrl: true,
      imageAlt: true,
    },
  });

  const tags = post.tags
    ? post.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];
  const galleryImages = parseBlogGallery(post.galleryImagesJson);
  const dateStr = new Date(post.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const bannerBg = CATEGORY_BG[post.category] || "bg-sky-wash";
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}`;

  const schemaImages: Array<{
    "@type": "ImageObject";
    url: string;
    caption: string;
    description: string;
  }> = [];

  if (post.seoImageUrl) {
    schemaImages.push({
      "@type": "ImageObject",
      url: toAbsoluteImageUrl(post.seoImageUrl, SITE_URL),
      caption: post.seoImageAlt || post.imageCaption || post.title,
      description: post.seoImageAlt || post.imageAlt || post.title,
    });
  }
  if (post.imageUrl && post.imageUrl !== post.seoImageUrl) {
    schemaImages.push({
      "@type": "ImageObject",
      url: toAbsoluteImageUrl(post.imageUrl, SITE_URL),
      caption: post.imageCaption || post.imageAlt || post.title,
      description: post.imageAlt || post.title,
    });
  }
  for (const g of galleryImages) {
    schemaImages.push({
      "@type": "ImageObject",
      url: toAbsoluteImageUrl(g.url, SITE_URL),
      caption: g.caption || g.alt || post.title,
      description: g.alt || g.caption || post.title,
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: post.seoTitle || post.title,
        description: post.metaDescription || post.summary,
        datePublished: post.createdAt.toISOString(),
        dateModified: post.updatedAt.toISOString(),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        author: {
          "@type": "Person",
          name: post.author,
        },
        publisher: {
          "@type": "Organization",
          name: "PernahGa",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/favicon.png`,
          },
        },
        articleSection: post.category,
        keywords: post.metaKeywords || post.tags || undefined,
        ...(schemaImages.length > 0 ? { image: schemaImages } : {}),
      },
    ],
  };

  return (
    <>
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="pt-[72px] w-full bg-background min-h-screen">
        {/* Breadcrumb */}
        <div className="w-full px-margin-sm md:px-margin py-3 border-b border-carbon bg-paper-white">
          <nav
            aria-label="Breadcrumb"
            className="max-w-7xl mx-auto flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant"
          >
            <Link href="/" className="hover:text-carbon transition-colors">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-carbon transition-colors">
              Blog
            </Link>
            <span>/</span>
            <span className="text-carbon truncate max-w-xs md:max-w-md">{post.title}</span>
          </nav>
        </div>

        {/* Masthead Banner */}
        <section className={`w-full ${bannerBg} border-b border-carbon`}>
          <div className="max-w-7xl mx-auto px-margin-sm md:px-margin py-space-xl">
            <div className="flex flex-col items-start gap-4 max-w-4xl">
              <span className="inline-block px-3.5 py-1 rounded-full border border-carbon bg-paper-white font-label-sm text-label-sm text-carbon uppercase tracking-wider font-bold">
                {post.category}
              </span>
              <h1 className="font-display-lg text-[36px] leading-[1.06] md:text-[52px] text-carbon uppercase tracking-tight">
                {post.title}
              </h1>
              <p className="font-body-lg text-body-md md:text-body-lg text-carbon/85 max-w-[64ch]">
                {post.summary}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-carbon/25 w-full text-sm text-carbon/85">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-paper-white border border-carbon flex items-center justify-center font-bold text-xs text-carbon">
                    PG
                  </span>
                  <span className="font-label-md text-label-md text-carbon font-bold">
                    {post.author}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-label-sm">
                  <IconCalendar className="w-4 h-4" />
                  {dateStr}
                </span>
                <span className="inline-flex items-center gap-1.5 font-label-sm tabular-nums">
                  <IconClock className="w-4 h-4" />
                  {post.readMinutes} menit baca
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Reading Column + Sidebar */}
        <section className="w-full px-margin-sm md:px-margin py-space-xl">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Calm Reading Column */}
            <article className="lg:col-span-8 space-y-6">
              {/* Thumbnail Hero Figure */}
              {post.imageUrl && (
                <figure className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
                  <img
                    src={post.imageUrl}
                    alt={post.imageAlt || post.title}
                    className="w-full max-h-[460px] object-cover"
                  />
                  {post.imageCaption && (
                    <figcaption className="px-5 py-3 text-xs text-on-surface-variant border-t border-carbon/15 bg-surface-container-low">
                      {post.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 md:p-10">
                <div
                  className="prose max-w-[68ch] text-on-surface
                    prose-headings:text-carbon prose-headings:tracking-tight
                    prose-h2:font-headline-md prose-h2:text-headline-md prose-h2:border-b prose-h2:border-carbon/15 prose-h2:pb-2 prose-h2:mt-8 prose-h2:mb-4
                    prose-h3:font-headline-sm prose-h3:text-headline-sm prose-h3:mt-6 prose-h3:mb-2
                    prose-p:font-body-md prose-p:text-[16px] prose-p:leading-[1.75] prose-p:text-on-surface prose-p:mb-5
                    prose-strong:text-carbon prose-strong:font-bold
                    prose-ul:list-disc prose-ul:pl-6 prose-ul:space-y-2 prose-ul:mb-5
                    prose-ol:list-decimal prose-ol:pl-6 prose-ol:space-y-2 prose-ol:mb-5
                    prose-li:font-body-md prose-li:text-[16px] prose-li:leading-[1.7] prose-li:text-on-surface
                    prose-img:rounded-xl prose-img:border prose-img:border-carbon/20 prose-img:my-4
                    prose-figcaption:text-xs prose-figcaption:text-on-surface-variant prose-figcaption:mt-1
                    prose-blockquote:border-l-4 prose-blockquote:border-carbon prose-blockquote:pl-4 prose-blockquote:py-2 prose-blockquote:bg-surface-container-low prose-blockquote:text-on-surface-variant prose-blockquote:my-6
                    prose-a:text-primary prose-a:underline prose-a:font-semibold hover:prose-a:text-carbon"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
                />
              </div>

              {/* Additional Gallery Photos */}
              {galleryImages.length > 0 && (
                <section className="bg-paper-white border border-carbon/20 rounded-2xl p-6 sm:p-8 space-y-4">
                  <h2 className="font-headline-sm text-headline-sm text-carbon">
                    Galeri Foto Artikel
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {galleryImages.map((img, idx) => (
                      <figure
                        key={`${img.url}-${idx}`}
                        className="rounded-xl overflow-hidden border border-carbon/20 bg-surface-container-low"
                      >
                        <img
                          src={img.url}
                          alt={img.alt || `${post.title} gambar ${idx + 1}`}
                          loading="lazy"
                          className="w-full h-56 object-cover"
                        />
                        {img.caption && (
                          <figcaption className="px-3.5 py-2.5 text-xs text-on-surface-variant border-t border-carbon/15">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Topik:
                  </span>
                  {tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blog?q=${encodeURIComponent(tag)}`}
                      className="px-3 py-1 rounded-full border border-carbon/30 bg-paper-white text-carbon font-label-sm text-xs hover:bg-carbon hover:text-paper-white transition-colors"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* Bottom Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Link
                  href="/blog"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-carbon bg-paper-white text-carbon font-label-md text-label-sm hover:bg-soft-mist transition-colors"
                >
                  <IconArrowLeft className="w-4 h-4" />
                  Kembali ke Blog
                </Link>
                <Link
                  href="/#harga"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-carbon bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary hover:border-primary transition-colors"
                >
                  Lihat Paket PernahGa
                  <IconArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24">
              <div className={`${bannerBg} border border-carbon rounded-2xl p-6`}>
                <h2 className="font-headline-sm text-headline-sm text-carbon tracking-tight mb-2">
                  Otomasi Bisnis UMKM Anda Sekarang
                </h2>
                <p className="font-body-sm text-body-sm text-carbon/85 mb-5">
                  WA CS AI, Instagram Autopost, Website Kustom, dan Jasa Upload Play Store dalam
                  satu platform terpadu.
                </p>
                <Link
                  href="/#harga"
                  className="min-h-[44px] w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-carbon text-paper-white font-label-md text-label-sm hover:bg-primary transition-colors"
                >
                  Pilih Paket Layanan
                  <IconArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {related.length > 0 && (
                <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-carbon/15">
                    <h2 className="font-headline-sm text-headline-sm text-carbon">
                      Artikel Terkait
                    </h2>
                  </div>
                  <div className="divide-y divide-carbon/15">
                    {related.map((r) => (
                      <Link
                        key={r.slug}
                        href={`/blog/${r.slug}`}
                        className="flex items-start gap-3 px-5 py-4 hover:bg-surface-container-low transition-colors group"
                      >
                        {r.imageUrl && (
                          <img
                            src={r.imageUrl}
                            alt={r.imageAlt || r.title}
                            loading="lazy"
                            className="w-16 h-14 rounded-lg object-cover border border-carbon/20 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full border border-carbon ${
                              CATEGORY_BG[r.category] || "bg-sky-wash"
                            } font-label-sm text-[10px] text-carbon uppercase tracking-wide mb-1.5`}
                          >
                            {r.category}
                          </span>
                          <h3 className="font-label-md text-label-md text-carbon group-hover:text-primary transition-colors leading-snug">
                            {r.title}
                          </h3>
                          <span className="font-label-sm text-xs text-on-surface-variant mt-1 block tabular-nums">
                            {r.readMinutes} menit baca
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-paper-white border border-carbon/20 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-carbon/15">
                  <h2 className="font-headline-sm text-headline-sm text-carbon">Jelajahi Topik</h2>
                </div>
                <div className="p-5 flex flex-wrap gap-2">
                  {Object.entries(CATEGORY_BG).map(([cat, bg]) => (
                    <Link
                      key={cat}
                      href={`/blog?kategori=${encodeURIComponent(cat)}`}
                      className={`px-3 py-1.5 rounded-full border border-carbon ${bg} text-carbon font-label-sm text-[11px] uppercase tracking-wide hover:opacity-85 transition-opacity`}
                    >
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
