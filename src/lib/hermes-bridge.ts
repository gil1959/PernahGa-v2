import prisma from "@/lib/prisma";
import { syncHermesWorkspaceFiles } from "@/lib/workspace-vault";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export async function runIsolatedWorkspaceChat(params: {
  businessId: string;
  userMessage: string;
  history?: ChatTurn[];
}): Promise<{
  reply: string;
  mode: "LIVE_HERMES" | "PREVIEW_OFFLINE";
  modelUsed: string;
  creditDeducted: number;
}> {
  const [settings, business] = await Promise.all([
    prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        hermesEnabled: true,
        hermesApiUrl: true,
        hermesApiKey: true,
        hermesTextModel: true,
      },
    }),
    prisma.business.findUnique({
      where: { id: params.businessId },
      select: {
        id: true,
        name: true,
        waCredits: true,
        enablePaymentGuidance: true,
        useSopStrict: true,
      },
    }),
  ]);

  if (!business) {
    throw new Error("Workspace bisnis tidak ditemukan.");
  }

  const contextMarkdown = await syncHermesWorkspaceFiles(business.id);

  // If Hermes / AI provider is not yet enabled or funded, return safe isolated preview
  if (!settings?.hermesEnabled || !settings.hermesApiUrl || !settings.hermesApiKey) {
    const paymentNote = business.enablePaymentGuidance
      ? "Fitur panduan hingga pembayaran aktif untuk workspace ini."
      : "Mode jawaban informatif aktif (arahkan pembayaran sedang nonaktif).";

    return {
      reply:
        `[Mode Siap Konek Hermes — Workspace ${business.name}]\n` +
        `Pesan Anda diterima: "${params.userMessage}"\n\n` +
        `Konteks terenkripsi workspace Anda (${contextMarkdown.length} karakter) sudah siap dibaca secara terisolasi. ${paymentNote} ` +
        `Begitu API AI Hermes/OpenRouter diaktifkan di Pengaturan Admin, balasan otomatis real-time akan langsung berjalan di sini.`,
      mode: "PREVIEW_OFFLINE",
      modelUsed: "preview-sandbox",
      creditDeducted: 0,
    };
  }

  if (business.waCredits <= 0) {
    throw new Error(
      "Kredit WhatsApp AI Anda telah habis. Hubungi tim PernahGa untuk menambah kuota kredit."
    );
  }

  const baseUrl = settings.hermesApiUrl.replace(/\/+$/, "");
  const model = settings.hermesTextModel?.trim() || "google/gemini-2.5-flash";

  const messages = [
    { role: "system", content: contextMarkdown },
    ...(params.history || []).slice(-8),
    { role: "user", content: params.userMessage },
  ];

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.hermesApiKey}`,
      "X-PernahGa-Workspace": business.id,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.5,
      max_tokens: 600,
    }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const errMsg = data?.error?.message || `AI gateway merespons HTTP ${res.status}`;
    throw new Error(`Koneksi Hermes/AI gagal: ${errMsg}`);
  }

  const reply =
    data?.choices?.[0]?.message?.content?.trim() ||
    "Maaf, belum ada respons dari asisten AI. Silakan coba kembali.";

  await prisma.business.update({
    where: { id: business.id },
    data: {
      waCredits: { decrement: 1 },
      whatsappConfig: {
        upsert: {
          create: { messageCount: 1 },
          update: { messageCount: { increment: 1 } },
        },
      },
    },
  });

  return {
    reply,
    mode: "LIVE_HERMES",
    modelUsed: model,
    creditDeducted: 1,
  };
}

export async function generateSocialPostViaHermes(params: {
  businessId: string;
  topicPrompt: string;
  photoCount: number;
  imageQuality: "STANDARD" | "HD_POSTER";
  captionLength: "SHORT" | "MEDIUM" | "LONG";
  captionExample?: string | null;
  styleReference?: string | null;
}): Promise<{
  caption: string;
  imagePrompts: string[];
  imageUrls: string[];
  mode: "LIVE_HERMES" | "PREVIEW_OFFLINE";
}> {
  const [settings, contextMarkdown] = await Promise.all([
    prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        hermesEnabled: true,
        hermesApiUrl: true,
        hermesApiKey: true,
        hermesTextModel: true,
        hermesImageModel: true,
      },
    }),
    syncHermesWorkspaceFiles(params.businessId),
  ]);

  if (!settings?.hermesEnabled || !settings.hermesApiUrl || !settings.hermesApiKey) {
    return {
      caption: `[Draft Preview — Menunggu Aktivasi Hermes]\nTopik: ${params.topicPrompt}\nGaya: ${
        params.styleReference || "Standar brand"
      }\n\n#PernahGa #UMKMIndonesia`,
      imagePrompts: Array.from(
        { length: params.photoCount },
        (_, i) => `Slide ${i + 1}: Visual untuk "${params.topicPrompt}"`
      ),
      imageUrls: [],
      mode: "PREVIEW_OFFLINE",
    };
  }

  const baseUrl = settings.hermesApiUrl.replace(/\/+$/, "");
  const textModel = settings.hermesTextModel?.trim() || "google/gemini-2.5-flash";
  const imageModel = settings.hermesImageModel?.trim() || "black-forest-labs/flux.2-klein";

  const lengthRule =
    params.captionLength === "SHORT"
      ? "singkat (2-3 kalimat + 5 hashtag)"
      : params.captionLength === "LONG"
      ? "panjang storytelling (3-4 paragraf + CTA + 10 hashtag)"
      : "sedang (1-2 paragraf + CTA + 7 hashtag)";

  const promptRes = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.hermesApiKey}`,
      "X-PernahGa-Workspace": params.businessId,
    },
    body: JSON.stringify({
      model: textModel,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: contextMarkdown },
        {
          role: "user",
          content:
            `Buat konten Instagram/Facebook dalam format JSON {"caption": string, "imagePrompts": string[]} ` +
            `dengan panjang caption ${lengthRule} dan tepat ${params.photoCount} prompt visual berbahasa Inggris yang detail.\n` +
            `Topik: ${params.topicPrompt}\n` +
            (params.captionExample ? `Contoh caption referensi: ${params.captionExample}\n` : "") +
            (params.styleReference ? `Referensi gaya foto/post: ${params.styleReference}\n` : ""),
        },
      ],
    }),
  });

  const promptJson = await promptRes.json().catch(() => null);
  let caption = "";
  let imagePrompts: string[] = [];

  try {
    const parsed = JSON.parse(promptJson?.choices?.[0]?.message?.content || "{}");
    caption = String(parsed.caption || "");
    imagePrompts = Array.isArray(parsed.imagePrompts)
      ? parsed.imagePrompts.map(String).slice(0, params.photoCount)
      : [];
  } catch {
    caption = promptJson?.choices?.[0]?.message?.content || "";
  }

  if (imagePrompts.length === 0) {
    imagePrompts = Array.from({ length: params.photoCount }, () => params.topicPrompt);
  }

  const imageUrls: string[] = [];
  for (const imgPrompt of imagePrompts) {
    const imgRes = await fetch(`${baseUrl}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.hermesApiKey}`,
      },
      body: JSON.stringify({
        model: imageModel,
        prompt: imgPrompt,
        n: 1,
        size: "1024x1024",
      }),
    }).catch(() => null);

    if (imgRes?.ok) {
      const imgData = await imgRes.json().catch(() => null);
      const url = imgData?.data?.[0]?.url;
      if (typeof url === "string") imageUrls.push(url);
    }
  }

  return {
    caption,
    imagePrompts,
    imageUrls,
    mode: "LIVE_HERMES",
  };
}
