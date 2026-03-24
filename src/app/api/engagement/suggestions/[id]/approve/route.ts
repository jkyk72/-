import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestion = await prisma.engagementSuggestion.update({
      where: { id: params.id },
      data: {
        status: "approved",
        approvedAt: new Date(),
      },
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Approve error:", error);
    return NextResponse.json({ error: "Approve failed" }, { status: 500 });
  }
}
