import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { scheduledAt } = body;

    if (!scheduledAt) {
      return NextResponse.json(
        { error: "scheduledAt is required" },
        { status: 400 }
      );
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        status: "scheduled",
        scheduledAt: new Date(scheduledAt),
      },
    });

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Schedule error:", error);
    return NextResponse.json({ error: "Schedule failed" }, { status: 500 });
  }
}
