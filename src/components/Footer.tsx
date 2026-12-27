import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-paper-white border-t border-carbon">
      <div className="max-w-7xl mx-auto px-margin-sm md:px-margin py-space-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-space-xl">
          {/* Brand */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center">
                <img src="/logo.png" alt="Logo PernahGa" className="w-full h-full object-cover" />
              </div>
              <span className="font-headline-md text-headline-md font-bold text-carbon">PernahGa</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
              Platform asisten AI untuk UMKM Indonesia. Otomasi layanan pelanggan WhatsApp, penjadwalan konten Instagram, dan website bisnis terpadu dalam satu dashboard.
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              WhatsApp Cloud API Resmi · Meta Graph API
            </p>
          </div>

          {/* Produk */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-md text-label-md text-carbon uppercase tracking-wider">Produk</span>
            <div className="flex flex-col gap-2">
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/wa-cs-ai">
                WA CS AI
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/instagram-autopost">
                Instagram Autopost
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/website-kustom">
                Website Kustom
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/layanan/upload-playstore">
                Jasa Upload Play Store
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/#harga">
                Paket &amp; Harga
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/#solusi-industri">
                Solusi per Industri
              </Link>
            </div>
          </div>

          {/* Perusahaan */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-md text-label-md text-carbon uppercase tracking-wider">Perusahaan</span>
            <div className="flex flex-col gap-2">
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/tentang">
                Tentang Kami
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/blog">
                Blog &amp; Artikel
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/#faq">
                FAQ
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-md text-label-md text-carbon uppercase tracking-wider">Legal</span>
            <div className="flex flex-col gap-2">
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/legal#privasi">
                Kebijakan Privasi
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/legal#syarat">
                Syarat &amp; Ketentuan
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/legal#penghapusan-data">
                Hak Penghapusan Data
              </Link>
              <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-carbon transition-colors" href="/legal#sla">
                SLA &amp; Garansi Uptime
              </Link>
            </div>
          </div>

          {/* Hubungi */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-md text-label-md text-carbon uppercase tracking-wider">Hubungi Kami</span>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="mailto:pernahgaofficial@gmail.com"
                aria-label="Email PernahGa"
                className="w-11 h-11 rounded-full border border-carbon bg-paper-white flex items-center justify-center hover:bg-sky-wash transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-carbon" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
              <a
                href="https://wa.me/6281538724063"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp PernahGa"
                className="w-11 h-11 rounded-full border border-carbon bg-mint-pop flex items-center justify-center hover:bg-mint-pop/80 transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-carbon" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </a>
              <a
                href="https://instagram.com/pernahgaofficial"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram PernahGa"
                className="w-11 h-11 rounded-full border border-carbon bg-lavender flex items-center justify-center hover:bg-lavender/80 transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-carbon" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
            <div className="inline-flex items-center gap-2 pt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-mint-pop border border-carbon" aria-hidden="true" />
              <span className="font-label-sm text-label-sm text-on-surface-variant">Semua Sistem Normal</span>
            </div>
          </div>
        </div>

        <div className="mt-space-xl pt-space-lg border-t border-carbon/20 flex flex-col md:flex-row items-center justify-between gap-space-md text-center md:text-left">
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            © 2026 PernahGa.com. Seluruh hak cipta dilindungi undang-undang.
          </span>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            Dibuat khusus untuk pelaku usaha di Indonesia
          </span>
        </div>
      </div>
    </footer>
  );
}
