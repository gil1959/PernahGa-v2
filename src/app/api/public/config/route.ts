import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getMidtransEndpoints } from "@/lib/midtrans";
import { normalizeWhatsappNumber } from "@/lib/sanitize";

export async function GET() {
  try {
    const settings = await prisma.systemSetting.findUnique({
      where: { id: "global" },
      select: {
        adminWhatsapp: true,
        midtransEnabled: true,
        midtransIsProduction: true,
        midtransClientKey: true,
        recaptchaEnabled: true,
        recaptchaSiteKey: true,
      },
    });

    const isProd = Boolean(settings?.midtransIsProduction);
    const { snapScriptUrl } = getMidtransEndpoints(isProd);

    return NextResponse.json({
      adminWhatsapp: normalizeWhatsappNumber(settings?.adminWhatsapp),
      midtransEnabled: Boolean(settings?.midtransEnabled && settings?.midtransClientKey),
      midtransIsProduction: isProd,
      midtransClientKey: settings?.midtransClientKey || "",
      snapScriptUrl,
      recaptchaEnabled: Boolean(settings?.recaptchaEnabled && settings?.recaptchaSiteKey),
      recaptchaSiteKey: settings?.recaptchaSiteKey || "",
    });
  } catch {
    const { snapScriptUrl } = getMidtransEndpoints(false);
    return NextResponse.json({
      adminWhatsapp: "6281538724063",
      midtransEnabled: false,
      midtransIsProduction: false,
      midtransClientKey: "",
      snapScriptUrl,
      recaptchaEnabled: false,
      recaptchaSiteKey: "",
    });
  }
}
