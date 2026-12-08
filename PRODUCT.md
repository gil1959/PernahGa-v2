# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Pelaku UMKM, pemilik toko online, pengelola kafe/klinik, dan profesional jasa di Indonesia yang melayani calon pembeli melalui WhatsApp serta mengelola promosi Instagram secara harian.

## Product Purpose
PernahGa menyatukan layanan pelanggan WhatsApp berbasis AI (Pega), penjadwalan konten Instagram, dan pengelolaan website bisnis kustom dalam satu platform web terpadu.

## Positioning
Berbeda dari chatbot tombol angka yang kaku, setiap akun PernahGa mendapatkan workspace Pega yang terisolasi untuk mempelajari katalog produk, harga, dan kebijakan bisnis, lengkap dengan pengalihan otomatis ke tim manusia (Human Takeover) dan integrasi langsung ke website bisnis.

## Operating Context
- Kanal utama pengguna adalah WhatsApp Cloud API resmi dan Meta Graph API untuk Instagram Bisnis.
- Situs publik melayani pengunjung pemasaran (Persuade) dan pembaca blog/dokumen legal (Read).
- Dashboard klien dan konsol admin melayani pengelolaan konfigurasi harian (Operate).

## Capabilities and Constraints
- Autentikasi akun berbasis email/password, verifikasi OTP opsional via SMTP, serta reset password bertoken.
- Manajemen artikel blog dengan generator draf AI dan penyuntingan halaman statis (Tentang Kami & Legal).
- Pengajuan tiket pembuatan/revisi website kustom dari dashboard klien.
- Bahasa antarmuka utama adalah Bahasa Indonesia yang ramah namun profesional (menggunakan sapaan "Anda").

## Brand Commitments
- **Nama & Maskot**: PernahGa dan asisten AI "Pega" (`public/logo.png`, model 3D `PegaScene`).
- **Palet Warna Baku**: Background `#f9f9f9`, Paper White `#ffffff`, Carbon Ink `#000000`, On Surface `#1b1b1b`, Sky Wash `#dceeff`, Mint Pop `#55db9c`, Sunburst `#ffd731`, Lavender `#e9ccff`, Electric Blue `#4da2ff`, Primary `#0060aa`, Secondary `#5542d7`, Ember `#fb4903`.
- **Tipografi Baku**: `Anton` untuk judul tampilan (display & headline) dan `Plus Jakarta Sans` untuk teks isi, label, serta antarmuka operasional.

## Evidence on Hand
- Logo dan aset ikon resmi di `public/logo.png` dan `src/app/favicon.ico`.
- Adegan 3D interaktif Pega di `src/components/PegaScene.tsx` dan `src/lib/pega-scene.ts`.
- Skema database Prisma untuk user, business, blogPost, pageContent, webTicket, dan systemSettings.

