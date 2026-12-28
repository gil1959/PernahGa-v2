import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUserFromSession } from "@/lib/auth";
import {
  decryptWorkspaceText,
  encryptWorkspaceText,
  syncHermesWorkspaceFiles,
} from "@/lib/workspace-vault";

async function getOrCreateBusiness(userId: string) {
  let business = await prisma.business.findUnique({
    where: { userId },
    include: {
      documents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!business) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    business = await prisma.business.create({
      data: {
        userId,
        name: `Bisnis ${user?.name || "Saya"}`,
        plan: "FREE",
      },
      include: {
        documents: { orderBy: { createdAt: "desc" } },
      },
    });
  }
  return business;
}

export async function GET() {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const business = await getOrCreateBusiness(session.userId);
    const hasPin = Boolean(business.workspacePinHash);

    return NextResponse.json({
      workspace: {
        id: business.id,
        businessName: business.name,
        plan: business.plan,
        waCsUnlocked: business.waCsUnlocked,
        igContentUnlocked: business.igContentUnlocked,
        customWebUnlocked: business.customWebUnlocked,
        waCredits: business.waCredits,
        waCreditsMax: business.waCreditsMax,
        igCredits: business.igCredits,
        igCreditsMax: business.igCreditsMax,
        onboardingCompleted: business.onboardingCompleted,
        brandTone: business.brandTone,
        useSopStrict: business.useSopStrict,
        enablePaymentGuidance: business.enablePaymentGuidance,
        enableCatalogRecommend: business.enableCatalogRecommend,
        enableHumanTakeover: business.enableHumanTakeover,
        hasWorkspacePin: hasPin,
        workspaceLocked: business.workspaceLocked && hasPin,
        businessDescription:
          business.workspaceLocked && hasPin
            ? ""
            : decryptWorkspaceText(business.businessDescriptionEnc),
        sopInstructions:
          business.workspaceLocked && hasPin
            ? ""
            : decryptWorkspaceText(business.sopInstructionsEnc),
        paymentGuide:
          business.workspaceLocked && hasPin
            ? ""
            : decryptWorkspaceText(business.paymentGuideEnc),
        documents: business.documents.map((doc) => ({
          id: doc.id,
          originalName: doc.originalName,
          mimeType: doc.mimeType,
          fileSize: doc.fileSize,
          createdAt: doc.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("Get workspace error:", error);
    return NextResponse.json({ error: "Gagal memuat workspace bisnis." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const business = await getOrCreateBusiness(session.userId);
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

    const businessName =
      typeof body.businessName === "string" && body.businessName.trim().length >= 2
        ? body.businessName.trim().slice(0, 120)
        : business.name;
    const businessDescription =
      typeof body.businessDescription === "string"
        ? body.businessDescription.trim().slice(0, 12000)
        : "";
    const sopInstructions =
      typeof body.sopInstructions === "string"
        ? body.sopInstructions.trim().slice(0, 12000)
        : "";
    const paymentGuide =
      typeof body.paymentGuide === "string" ? body.paymentGuide.trim().slice(0, 5000) : "";

    const validTones = new Set(["RAMAH", "FORMAL", "SANTAI"]);
    const brandTone = validTones.has(body.brandTone) ? body.brandTone : "RAMAH";

    const useSopStrict = Boolean(body.useSopStrict);
    const enablePaymentGuidance = Boolean(body.enablePaymentGuidance);
    const enableCatalogRecommend = body.enableCatalogRecommend !== false;
    const enableHumanTakeover = body.enableHumanTakeover !== false;

    const rawPin = typeof body.workspacePin === "string" ? body.workspacePin.trim() : "";
    let workspacePinHash = business.workspacePinHash;
    let workspaceLocked = business.workspaceLocked;

    if (rawPin) {
      if (rawPin.length < 4 || rawPin.length > 32) {
        return NextResponse.json(
          { error: "Password/PIN kunci workspace minimal 4 karakter." },
          { status: 400 }
        );
      }
      workspacePinHash = await bcrypt.hash(rawPin, 10);
      workspaceLocked = false;
    }

    if (body.removeWorkspacePin === true) {
      workspacePinHash = null;
      workspaceLocked = false;
    }

    await prisma.business.update({
      where: { id: business.id },
      data: {
        name: businessName,
        onboardingCompleted: true,
        businessDescriptionEnc: encryptWorkspaceText(businessDescription),
        sopInstructionsEnc: encryptWorkspaceText(sopInstructions),
        paymentGuideEnc: encryptWorkspaceText(paymentGuide),
        brandTone,
        useSopStrict,
        enablePaymentGuidance,
        enableCatalogRecommend,
        enableHumanTakeover,
        workspacePinHash,
        workspaceLocked,
      },
    });

    await syncHermesWorkspaceFiles(business.id);

    return NextResponse.json({
      message: "Workspace AI terenkripsi berhasil disimpan dan disinkronkan.",
    });
  } catch (error) {
    console.error("Save workspace error:", error);
    return NextResponse.json({ error: "Gagal menyimpan data workspace." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getUserFromSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const business = await getOrCreateBusiness(session.userId);
    const body = await req.json().catch(() => null);
    const action = typeof body?.action === "string" ? body.action : "";

    if (action === "lock") {
      if (!business.workspacePinHash) {
        return NextResponse.json(
          { error: "Buat password/PIN workspace terlebih dahulu sebelum mengunci." },
          { status: 400 }
        );
      }
      await prisma.business.update({
        where: { id: business.id },
        data: { workspaceLocked: true },
      });
      return NextResponse.json({ locked: true, message: "Workspace berhasil dikunci." });
    }

    if (action === "unlock") {
      const pin = typeof body?.pin === "string" ? body.pin.trim() : "";
      if (!business.workspacePinHash) {
        return NextResponse.json({ locked: false });
      }
      const valid = await bcrypt.compare(pin, business.workspacePinHash);
      if (!valid) {
        return NextResponse.json({ error: "Password/PIN workspace salah." }, { status: 401 });
      }
      await prisma.business.update({
        where: { id: business.id },
        data: { workspaceLocked: false },
      });
      return NextResponse.json({
        locked: false,
        businessDescription: decryptWorkspaceText(business.businessDescriptionEnc),
        sopInstructions: decryptWorkspaceText(business.sopInstructionsEnc),
        paymentGuide: decryptWorkspaceText(business.paymentGuideEnc),
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (error) {
    console.error("Patch workspace lock error:", error);
    return NextResponse.json({ error: "Gagal memproses kunci workspace." }, { status: 500 });
  }
}
