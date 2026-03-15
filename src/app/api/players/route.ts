import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const players = await prisma.player.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ players });
}
