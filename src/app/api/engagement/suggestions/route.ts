import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/utils";
import { generateEngagementComments } from "@/lib/ai/generate-engagement";
import { Tone } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { targetId, tone, ngWords } = body;

    if (!targetId) {
      return NextResponse.json({ error: "targetId is required" }, { status: 400 });
    }

    const target = await prisma.engagementTarget.findUnique({
      where: { id: targetId },
    });

    if (!target) {
      return NextResponse.json({ error: "Target not found" }, { status: 404 });
    }

    const comments = await generateEngagementComments({
      targetHandle: target.handle,
      targetDisplayName: target.displayName || target.handle,
      tone: (tone as Tone) || "casual",
      ngWords: ngWords || [],
    });

    const suggestions = [];
    for (const comment of comments) {
      const suggestion = await prisma.engagementSuggestion.create({
        data: {
          userId: DEMO_USER_ID,
          targetId: target.id,
          type: "comment",
          suggestionText: comment.text,
          intent: comment.intent,
          status: "pending",
        },
      });
      suggestions.push(suggestion);
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Suggestion generation error:", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
