import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, handle, displayName } = body;

    if (!provider || !handle) {
      return NextResponse.json(
        { error: "provider and handle are required" },
        { status: 400 }
      );
    }

    const target = store.createTarget({
      userId: DEMO_USER_ID,
      provider,
      handle,
      displayName: displayName || null,
      source: "manual",
      score: 0,
      lastInteractedAt: null,
    });

    return NextResponse.json({ target });
  } catch (error) {
    console.error("Target creation error:", error);
    return NextResponse.json({ error: "Failed to create target" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const targets = store.getTargetsByUser(DEMO_USER_ID);
    return NextResponse.json({ targets });
  } catch (error) {
    console.error("Targets fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch targets" }, { status: 500 });
  }
}
