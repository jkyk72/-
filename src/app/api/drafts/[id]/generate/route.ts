import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateCopies } from "@/lib/ai/generate-copies";
import { Provider, Purpose, Tone } from "@/types";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const draft = await prisma.draft.findUnique({
      where: { id: params.id },
    });

    if (!draft) {
      return NextResponse.json({ error: "Draft not found" }, { status: 404 });
    }

    const providers: Provider[] = JSON.parse(draft.selectedProvidersJson);
    const ngWords: string[] = draft.ngWordsJson
      ? JSON.parse(draft.ngWordsJson)
      : [];

    const results = await generateCopies({
      baseText: draft.baseText,
      purpose: draft.purpose as Purpose,
      tone: draft.tone as Tone,
      ngWords,
      providers,
    });

    // Save generated copies to DB
    const copies = [];
    for (const result of results) {
      for (const v of result.variants) {
        const copy = await prisma.generatedCopy.create({
          data: {
            draftId: draft.id,
            provider: result.provider,
            variant: v.variant,
            body: v.body,
            hashtagsJson: JSON.stringify(v.hashtags),
            hook: v.hook,
            cta: v.cta,
          },
        });
        copies.push(copy);
      }
    }

    return NextResponse.json({ results, copies });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Generation failed" },
      { status: 500 }
    );
  }
}
