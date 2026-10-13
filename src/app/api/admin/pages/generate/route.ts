import { NextResponse } from 'next/server';
import { getUserFromSession } from '@/lib/auth';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export async function POST(req: Request) {
  try {
    const user = await getUserFromSession();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { prompt } = await req.json();

    const systemPrompt = "Anda adalah Pega, AI asisten. Anda harus memberikan jawaban HANYA DALAM FORMAT JSON murni (tanpa markdown block seperti ```json). JSON tersebut harus memiliki 4 property: 'title_id' (Judul bahasa Indonesia), 'content_id' (Konten HTML bahasa Indonesia), 'title_en' (Judul English), dan 'content_en' (Konten HTML English). Konten HARUS PANJANG, MENDETAIL, INFORMATIF, dan terstruktur dengan rapi. Gunakan elemen HTML yang kaya (seperti <h2>, <h3>, <p>, <ul>, <li>, <strong>, <blockquote>). PENTING: Jangan gunakan karakter newline literal (ENTER) di dalam nilai string JSON, gunakan escape string '\\n' atau format minified 1 baris. DILARANG ada teks lain selain JSON.";
    const combinedPrompt = `${systemPrompt} User: Buatkan draft untuk: ${prompt}`;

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
        throw e;
      }
    }
    
    // Clean up any rogue markdown blocks just in case
    let content = stdout.trim();
    if (content.startsWith('```json')) {
      content = content.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (content.startsWith('```')) {
      content = content.replace(/^```\n/, '').replace(/\n```$/, '');
    }

    // Advanced JSON sanitization: strip literal newlines but preserve escaped ones
    content = content.replace(/\\n/g, '\\\\n'); // Escape valid \n first
    content = content.replace(/[\n\r]/g, '');   // Remove illegal literal newlines
    content = content.replace(/\\\\n/g, '\\n'); // Restore valid \n

    try {
      const parsed = JSON.parse(content);
      return NextResponse.json({
        titleId: parsed.title_id || "",
        contentId: parsed.content_id || "",
        titleEn: parsed.title_en || "",
        contentEn: parsed.content_en || ""
      });
    } catch (parseErr) {
      console.error("JSON Parse Error:", parseErr, "Raw Content:", content);
      return NextResponse.json({ error: "AI tidak mengembalikan format JSON yang valid." }, { status: 500 });
    }
  } catch (error: any) {
    console.error("AI Gen Error:", error.message || error);
    return NextResponse.json({ content: "<p><b>Mohon Maaf:</b> Model AI Pega sedang mengalami kendala (timeout/error memanggil Hermes CLI). Anda dapat mengisi bagian ini secara manual.</p>" });
  }
}