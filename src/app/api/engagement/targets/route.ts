import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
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

    const target = await prisma.engagementTarget.create({
      data: {
        userId: DEMO_USER_ID,
        provider,
        handle,
        displayName: displayName || null,
        source: "manual",
      },
    });

    return NextResponse.json({ target });
  } catch (error) {
    console.error("Target creation error:", error);
    return NextResponse.json({ error: "Failed to create target" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const targets = await prisma.engagementTarget.findMany({
      where: { userId: DEMO_USER_ID },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ targets });
  } catch (error) {
    console.error("Targets fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch targets" }, { status: 500 });
  }
}
