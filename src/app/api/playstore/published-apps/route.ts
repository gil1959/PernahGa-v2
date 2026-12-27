import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const apps = await prisma.publishedApp.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        category: true,
        logoUrl: true,
        playStoreUrl: true,
      },
    });
    return NextResponse.json({ apps });
  } catch (error) {
    console.error("Public get published apps error:", error);
    return NextResponse.json({ apps: [] });
  }
}
