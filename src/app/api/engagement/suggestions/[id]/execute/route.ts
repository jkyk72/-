import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/utils";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestion = await prisma.engagementSuggestion.update({
      where: { id: params.id },
      data: {
        status: "executed",
        executedAt: new Date(),
      },
      include: { target: true },
    });

    // Update target's lastInteractedAt
    await prisma.engagementTarget.update({
      where: { id: suggestion.targetId },
      data: { lastInteractedAt: new Date() },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: DEMO_USER_ID,
        action: "engagement_executed",
        entityType: "engagement_suggestion",
        entityId: suggestion.id,
        payloadJson: JSON.stringify({
          targetHandle: suggestion.target.handle,
          type: suggestion.type,
          intent: suggestion.intent,
        }),
      },
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Execute error:", error);
    return NextResponse.json({ error: "Execute failed" }, { status: 500 });
  }
}
