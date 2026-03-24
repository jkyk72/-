import { NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";

export async function GET() {
  try {
    const candidates = store.getCandidates(DEMO_USER_ID, 10);
    return NextResponse.json({ candidates });
  } catch (error) {
    console.error("Today candidates error:", error);
    return NextResponse.json({ error: "Failed to fetch candidates" }, { status: 500 });
  }
}
