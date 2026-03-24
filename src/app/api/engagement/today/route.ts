import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/utils";

export async function GET() {
  try {
    // Get top candidates: oldest interaction first, then by score desc
    const targets = await prisma.engagementTarget.findMany({
      where: { userId: DEMO_USER_ID },
      orderBy: [
        { lastInteractedAt: "asc" },
        { score: "desc" },
      ],
      take: 10,
      include: {
        suggestions: {
          where: { status: { in: ["pending", "approved"] } },
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
    });

    return NextResponse.json({ candidates: targets });
  } catch (error) {
    console.error("Today candidates error:", error);
    return NextResponse.json({ error: "Failed to fetch candidates" }, { status: 500 });
  }
}
