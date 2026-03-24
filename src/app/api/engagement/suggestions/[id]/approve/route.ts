import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const suggestion = store.updateSuggestion(params.id, {
      status: "approved",
      approvedAt: new Date(),
    });

    if (!suggestion) {
      return NextResponse.json({ error: "Suggestion not found" }, { status: 404 });
    }

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error("Approve error:", error);
    return NextResponse.json({ error: "Approve failed" }, { status: 500 });
  }
}
