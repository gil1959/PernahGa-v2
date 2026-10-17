import { NextResponse } from 'next/server';
import { getUserFromSession } from '@/lib/auth';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const BLOG_CATEGORIES = [
  "WhatsApp Marketing",
  "Instagram Growth",
  "AI untuk Bisnis",
  "Studi Kasus UMKM",
  "Strategi Bisnis",
  "Tips & Trik",
  "Teknologi Digital",
  "Tren Viral UMKM",
  "E-Commerce",
  "Produktivitas",
];

export async function GET() {
  return NextResponse.json({ categories: BLOG_CATEGORIES });
}

export async function POST(req: Request) {
  const user = await getUserFromSession();
  if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { category } = await req.json();
  if (!category) return NextResponse.json({ error: 'Kategori wajib diisi.' }, { status: 400 });

  const systemPrompt = `Anda adalah Pega, AI penulis konten profesional untuk platform PernahGa yang melayani UMKM Indonesia. Tugas Anda: buat SATU artikel blog lengkap dan berkualitas tinggi dalam bahasa Indonesia untuk kategori "${category}".

ATURAN KETAT:
1. Jawab HANYA dengan satu objek JSON murni, tanpa teks apapun di luar JSON, tanpa markdown block.
2. JSON harus memiliki property berikut PERSIS:
   - "title": string (judul artikel yang menarik dan SEO-friendly, max 70 karakter)
   - "category": string (harus "${category}")
   - "summary": string (ringkasan 2-3 kalimat yang engaging, max 200 karakter)
   - "content": string (isi artikel LENGKAP dalam format HTML, minimal 600 kata, gunakan tag <h2>, <h3>, <p>, <ul>, <li>, <strong>, <blockquote>. TIDAK BOLEH ada newline literal, gunakan spasi biasa antar tag)
   - "author": string (nama penulis, gunakan "Tim Riset PernahGa")
   - "readMinutes": number (estimasi menit baca, antara 4-10)
   - "tags": string (5-8 tag relevan dipisah koma)
   - "seoTitle": string (SEO title, max 60 karakter)
   - "metaDescription": string (meta description, max 160 karakter, mengandung keyword utama)
   - "metaKeywords": string (5-8 keyword SEO dipisah koma)
   - "socialTitle": string (judul menarik untuk dibagikan di sosmed, max 80 karakter)
   - "socialDesc": string (deskripsi singkat untuk sosmed, max 120 karakter)
3. Konten harus relevan dengan UMKM Indonesia, praktis, informatif, dan mengandung tips yang bisa langsung diterapkan.`;

  const combinedPrompt = `${systemPrompt} Buat artikel sekarang untuk kategori: ${category}`;

  let stdout = "";
  try {
    const result = await execFileAsync("/home/ubuntu/.local/bin/hermes", ["-z", combinedPrompt], {
      timeout: 120000,
      maxBuffer: 5 * 1024 * 1024,
      env: { ...process.env, HERMES_IGNORE_UPDATE: "1" }
    });
    stdout = result.stdout;
  } catch (e: any) {
    if (e.stdout && e.stdout.trim().length > 0) {
      stdout = e.stdout;
    } else {
      console.error("Blog AI Gen Error:", e.message);
      return NextResponse.json({ error: "AI gagal merespons. Coba lagi." }, { status: 500 });
    }
  }

  let content = stdout.trim();
  if (content.startsWith('```json')) content = content.replace(/^```json\n?/, '').replace(/\n?```$/, '');
  else if (content.startsWith('```')) content = content.replace(/^```\n?/, '').replace(/\n?```$/, '');

  // Sanitize literal newlines inside JSON strings
  content = content.replace(/\\n/g, '\\\\n');
  content = content.replace(/[\n\r]/g, '');
  content = content.replace(/\\\\n/g, '\\n');

  try {
    const parsed = JSON.parse(content);
    return NextResponse.json({
      title: parsed.title || "",
      category: parsed.category || category,
      summary: parsed.summary || "",
      content: parsed.content || "",
      author: parsed.author || "Tim Riset PernahGa",
      readMinutes: parsed.readMinutes || 5,
      tags: parsed.tags || "",
      seoTitle: parsed.seoTitle || "",
      metaDescription: parsed.metaDescription || "",
      metaKeywords: parsed.metaKeywords || "",
      socialTitle: parsed.socialTitle || "",
      socialDesc: parsed.socialDesc || "",
    });
  } catch (parseErr) {
    console.error("JSON Parse Error:", parseErr, "Raw:", content.slice(0, 300));
    return NextResponse.json({ error: "AI mengembalikan format tidak valid. Coba lagi." }, { status: 500 });
  }
}
