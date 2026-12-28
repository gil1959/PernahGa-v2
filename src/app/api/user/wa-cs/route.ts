import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import { syncHermesWorkspaceFiles } from "@/lib/workspace-vault";

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const [business, settings] = await Promise.all([
      prisma.business.findUnique({
        where: { userId: session.userId },
        include: {
          whatsappConfig: true,
          documents: { select: { id: true, originalName: true } },
        },
      }),
      prisma.systemSetting.findUnique({
        where: { id: "global" },
        select: {
          hermesEnabled: true,
          hermesApiUrl: true,
          hermesTextModel: true,
          waGatewayUrl: true,
          waGatewayApiKey: true,
        },
      }),
    ]);

    if (!business) {
      return NextResponse.json({ unlocked: false, error: "Workspace bisnis belum tersedia." });
    }

    let gatewayQr: { status: string; qrDataUrl: string | null; note: string } = {
      status: business.whatsappConfig?.status || "DISCONNECTED",
      qrDataUrl: null,
      note: settings?.waGatewayUrl
        ? "Klik Buat QR Barcode untuk memulai sesi pairing WhatsApp."
        : "Gateway QR WhatsApp Hermes siap dihubungkan begitu API gateway diaktifkan di Pengaturan Admin.",
    };

    if (settings?.waGatewayUrl && business.waCsUnlocked) {
      try {
        const gwRes = await fetch(
          `${settings.waGatewayUrl.replace(/\/+$/, "")}/sessions/${encodeURIComponent(
            business.id
          )}/qr`,
          {
            headers: settings.waGatewayApiKey
              ? { Authorization: `Bearer ${settings.waGatewayApiKey}` }
              : undefined,
            cache: "no-store",
          }
        );
        if (gwRes.ok) {
          const gwData = await gwRes.json().catch(() => null);
          if (gwData) {
            gatewayQr = {
              status: gwData.status || gatewayQr.status,
              qrDataUrl: gwData.qrDataUrl || gwData.qr || null,
              note: gwData.note || "Pindai QR ini melalui WhatsApp > Perangkat Tertaut.",
            };
          }
        }
      } catch {
        // gateway offline; keep graceful standby state
      }
    }

    return NextResponse.json({
      unlocked: business.waCsUnlocked,
      businessId: business.id,
      businessName: business.name,
      plan: business.plan,
      onboardingCompleted: business.onboardingCompleted,
      waCredits: business.waCredits,
      waCreditsMax: business.waCreditsMax,
      enablePaymentGuidance: business.enablePaymentGuidance,
      useSopStrict: business.useSopStrict,
      documentsCount: business.documents.length,
      whatsappConfig: business.whatsappConfig || {
        phoneNumber: "",
        status: "DISCONNECTED",
        autoReply: true,
        messageCount: 0,
      },
      hermesReady: Boolean(settings?.hermesEnabled && settings?.hermesApiUrl),
      hermesModel: settings?.hermesTextModel || "Menunggu konfigurasi Admin",
      waGatewayConfigured: Boolean(settings?.waGatewayUrl),
      gatewayQr,
    });
  } catch (error) {
    console.error("Get WA CS state error:", error);
    return NextResponse.json({ error: "Gagal memuat data WhatsApp AI CS." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const business = await prisma.business.findUnique({ where: { userId: session.userId } });
    if (!business || !business.waCsUnlocked) {
      return NextResponse.json(
        { error: "Fitur WhatsApp AI CS belum terbuka pada paket Anda." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const phoneNumber =
      typeof body?.phoneNumber === "string" ? body.phoneNumber.trim().slice(0, 30) : undefined;
    const autoReply = typeof body?.autoReply === "boolean" ? body.autoReply : undefined;
    const enablePaymentGuidance =
      typeof body?.enablePaymentGuidance === "boolean" ? body.enablePaymentGuidance : undefined;
    const action = typeof body?.action === "string" ? body.action : "save";

    const nextStatus =
      action === "disconnect"
        ? "DISCONNECTED"
        : action === "connect"
        ? "CONNECTED"
        : undefined;

    await prisma.whatsappConfig.upsert({
      where: { businessId: business.id },
      create: {
        businessId: business.id,
        phoneNumber: phoneNumber || null,
        autoReply: autoReply !== false,
        status: nextStatus || "DISCONNECTED",
      },
      update: {
        ...(phoneNumber !== undefined ? { phoneNumber } : {}),
        ...(autoReply !== undefined ? { autoReply } : {}),
        ...(nextStatus ? { status: nextStatus } : {}),
      },
    });

    if (enablePaymentGuidance !== undefined) {
      await prisma.business.update({
        where: { id: business.id },
        data: { enablePaymentGuidance },
      });
      await syncHermesWorkspaceFiles(business.id);
    }

    return NextResponse.json({ message: "Pengaturan WhatsApp AI CS berhasil diperbarui." });
  } catch (error) {
    console.error("Update WA CS error:", error);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan WA CS." }, { status: 500 });
  }
}
