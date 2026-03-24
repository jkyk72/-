import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";
import { parse } from "csv-parse/sync";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "CSV file required" }, { status: 400 });
    }

    const text = await file.text();
    const records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const targets = [];
    for (const record of records) {
      const provider = record.provider || record.Provider || "x";
      const handle = record.handle || record.Handle || record.username || record.Username;
      const displayName = record.displayName || record.display_name || record.name || record.Name;

      if (!handle) continue;

      const target = store.createTarget({
        userId: DEMO_USER_ID,
        provider,
        handle,
        displayName: displayName || null,
        source: "csv",
        score: 0,
        lastInteractedAt: null,
      });
      targets.push(target);
    }

    return NextResponse.json({ imported: targets.length, targets });
  } catch (error) {
    console.error("CSV import error:", error);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}
