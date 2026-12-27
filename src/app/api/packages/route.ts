import { NextResponse } from "next/server";
import { getActivePackages } from "@/lib/packages";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawCat = searchParams.get("category");
    const category = rawCat === "PLAYSTORE_UPLOAD" ? "PLAYSTORE_UPLOAD" : "SUBSCRIPTION";
    const packages = await getActivePackages(category);
    return NextResponse.json({ packages });
  } catch (error) {
    console.error("Get public packages error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar paket" }, { status: 500 });
  }
}
