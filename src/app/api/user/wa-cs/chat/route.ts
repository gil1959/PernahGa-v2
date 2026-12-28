import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { runIsolatedWorkspaceChat, type ChatTurn } from "@/lib/hermes-bridge";

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const rl = checkRateLimit(`wa-chat:${session.userId}:${getClientIp(req)}`, 20, 5 * 60 * 1000);
    if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

    const business = await prisma.business.findUnique({
      where: { userId: session.userId },
      select: { id: true, waCsUnlocked: true, waCredits: true },
    });

    if (!business || !business.waCsUnlocked) {
      return NextResponse.json(
        { error: "Fitur WhatsApp AI CS belum terbuka pada paket Anda." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const message = typeof body?.message === "string" ? body.message.trim().slice(0, 1500) : "";
    if (!message) {
      return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
    }

    const history: ChatTurn[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (m: unknown): m is ChatTurn =>
              typeof m === "object" &&
              m !== null &&
              ((m as ChatTurn).role === "user" || (m as ChatTurn).role === "assistant") &&
              typeof (m as ChatTurn).content === "string"
          )
          .slice(-8)
      : [];

    const result = await runIsolatedWorkspaceChat({
      businessId: business.id,
      userMessage: message,
      history,
    });

    const refreshed = await prisma.business.findUnique({
      where: { id: business.id },
      select: { waCredits: true },
    });

    return NextResponse.json({
      reply: result.reply,
      mode: result.mode,
      modelUsed: result.modelUsed,
      creditDeducted: result.creditDeducted,
      remainingWaCredits: refreshed?.waCredits ?? business.waCredits,
    });
  } catch (error) {
    console.error("WA CS chat error:", error);
    const msg = error instanceof Error ? error.message : "Gagal memproses balasan AI.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
