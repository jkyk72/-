import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";
import { mockGenerateEngagementComments } from "@/lib/ai/mock-generate";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { targetId, tone } = body;

    if (!targetId) {
      return NextResponse.json({ error: "targetId is required" }, { status: 400 });
    }

    const target = store.getTarget(targetId);

    if (!target) {
      return NextResponse.json({ error: "Target not found" }, { status: 404 });
    }

    // Use mock generator (no API key needed)
    const comments = mockGenerateEngagementComments({
      targetHandle: target.handle,
      targetDisplayName: target.displayName || target.handle,
      tone: tone || "casual",
    });

    const suggestions = [];
    for (const comment of comments) {
      const suggestion = store.createSuggestion({
        userId: DEMO_USER_ID,
        targetId: target.id,
        type: "comment",
        suggestionText: comment.text,
        intent: comment.intent,
        status: "pending",
        approvedAt: null,
        executedAt: null,
      });
      suggestions.push(suggestion);
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Suggestion generation error:", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
