import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEMO_USER_ID } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { baseText, purpose, tone, ngWords, providers, assetIds } = body;

    if (!baseText || !purpose || !tone || !providers?.length) {
      return NextResponse.json(
        { error: "baseText, purpose, tone, providers are required" },
        { status: 400 }
      );
    }

    const draft = await prisma.draft.create({
      data: {
        userId: DEMO_USER_ID,
        baseText,
        purpose,
        tone,
        ngWordsJson: JSON.stringify(ngWords || []),
        selectedProvidersJson: JSON.stringify(providers),
        assetIds: assetIds ? JSON.stringify(assetIds) : null,
      },
    });

    return NextResponse.json({ draft });
  } catch (error) {
    console.error("Draft creation error:", error);
    return NextResponse.json({ error: "Failed to create draft" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const drafts = await prisma.draft.findMany({
      where: { userId: DEMO_USER_ID },
      orderBy: { createdAt: "desc" },
      include: { generatedCopies: true },
    });
    return NextResponse.json({ drafts });
  } catch (error) {
    console.error("Drafts fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch drafts" }, { status: 500 });
  }
}
