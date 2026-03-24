import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestion = store.updateSuggestion(params.id, {
      status: "executed",
      executedAt: new Date(),
    });

    if (!suggestion) {
      return NextResponse.json({ error: "Suggestion not found" }, { status: 404 });
    }

    // Update target's lastInteractedAt
    store.updateTarget(suggestion.targetId, {
      lastInteractedAt: new Date(),
    });

    // Create audit log
    store.createAuditLog({
      userId: DEMO_USER_ID,
      action: "engagement_executed",
      entityType: "engagement_suggestion",
      entityId: suggestion.id,
      payloadJson: JSON.stringify({
        targetHandle: suggestion.target?.handle,
        type: suggestion.type,
        intent: suggestion.intent,
      }),
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Execute error:", error);
    return NextResponse.json({ error: "Execute failed" }, { status: 500 });
  }
}
