import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-paper-white border-t border-carbon mt-space-2xl">
      <div className="w-full px-margin-sm md:px-margin py-space-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-space-xl">

          {/* Brand */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <div className="flex items-center gap-space-sm">
              <div className="w-9 h-9 rounded-full bg-mint-pop border border-carbon overflow-hidden flex items-center justify-center shadow-[1px_1px_0px_#000000]">
                <img src="/logo.png" alt="PernahGa Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-headline-md text-headline-md font-bold text-carbon">PernahGa</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
              Platform AI untuk UMKM Indonesia. Otomasi layanan pelanggan WhatsApp, manajemen konten Instagram, dan pembuatan website bisnis kustom dalam satu platform terpadu.
            </p>
            <div className="flex items-center gap-space-sm pt-space-xs">
              <div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full border border-carbon bg-sky-wash text-carbon font-label-sm text-label-sm shadow-[2px_2px_0px_#000000]">
                <span className="material-symbols-outlined text-sm">lock</span>WhatsApp Cloud API Resmi
              </div>
              <div className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full border border-carbon bg-lavender text-carbon font-label-sm text-label-sm shadow-[2px_2px_0px_#000000]">
                <span className="material-symbols-outlined text-sm">bolt</span>Meta Graph API
              </div>
            </div>
          </div>

          {/* Produk */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-lg text-label-lg text-carbon uppercase tracking-wider">Produk</span>
            <div className="flex flex-col gap-space-xs">
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/wa-cs-ai">WA CS AI</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/instagram-autopost">Instagram Autopost</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/fitur/website-kustom">Website Kustom</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/#harga">Paket &amp; Harga</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/#solusi-industri">Solusi per Industri</Link>
            </div>
          </div>

          {/* Perusahaan */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-lg text-label-lg text-carbon uppercase tracking-wider">Perusahaan</span>
            <div className="flex flex-col gap-space-xs">
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/tentang">Tentang Kami</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/blog">Blog &amp; Artikel</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/#faq">FAQ</Link>
            </div>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-lg text-label-lg text-carbon uppercase tracking-wider">Legal</span>
            <div className="flex flex-col gap-space-xs">
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/legal#privasi">Kebijakan Privasi</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/legal#syarat">Syarat &amp; Ketentuan</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/legal#penghapusan-data">Hak Penghapusan Data</Link>
              <Link className="font-body-md text-body-md text-on-surface-variant hover:text-carbon transition-colors" href="/legal#sla">SLA &amp; Garansi Uptime</Link>
            </div>
          </div>

          {/* Hubungi */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-label-lg text-label-lg text-carbon uppercase tracking-wider">Hubungi Kami</span>
            <div className="flex items-center gap-space-sm pt-space-xs">
              {/* Email */}
              <a href="mailto:pernahgaofficial@gmail.com" aria-label="Email PernahGa" className="w-10 h-10 rounded-full border border-carbon bg-paper-white flex items-center justify-center hover:scale-110 transition-transform shadow-[2px_2px_0px_#000000] hover:bg-sky-wash">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-carbon">
                  <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                </svg>
              </a>
              {/* WhatsApp */}
              <a href="https://wa.me/6281538724063" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp PernahGa" className="w-10 h-10 rounded-full border border-carbon flex items-center justify-center bg-[#25D366] hover:scale-110 transition-transform shadow-[2px_2px_0px_#000000]">
                <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
              {/* Instagram */}
              <a href="https://instagram.com/pernahgaofficial" target="_blank" rel="noopener noreferrer" aria-label="Instagram PernahGa" className="w-10 h-10 rounded-full border border-carbon flex items-center justify-center hover:scale-110 transition-transform shadow-[2px_2px_0px_#000000]" style={{ background: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)" }}>
                <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                </svg>
              </a>
            </div>
            <div className="inline-flex items-center gap-space-xs pt-space-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-mint-pop border border-carbon"></span>
              <span className="font-label-sm text-label-sm text-carbon">Semua Sistem Normal</span>
            </div>
          </div>

        </div>

        <div className="mt-space-2xl pt-space-lg border-t border-carbon flex flex-col md:flex-row items-center justify-between gap-space-md">
          <span className="font-body-sm text-body-sm text-on-surface-variant">© 2026 PernahGa.com. Seluruh hak cipta dilindungi undang-undang.</span>
          <div className="flex items-center gap-space-sm">
            <div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full border border-carbon bg-surface-container-high text-carbon font-label-sm text-label-sm font-bold">
              <span className="w-3.5 h-2.5 rounded-sm overflow-hidden border border-carbon/40 flex flex-col shrink-0">
                <span className="w-full h-1/2 bg-red-600"></span>
                <span className="w-full h-1/2 bg-white"></span>
              </span>
              <span>Dibuat Khusus untuk Pengusaha Indonesia</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
