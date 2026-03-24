import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const assets = [];

    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const ext = path.extname(file.name) || ".jpg";
      const filename = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`;
      const filepath = path.join(uploadDir, filename);

      await writeFile(filepath, buffer);

      const type = file.type.startsWith("video/") ? "video" : "image";

      const asset = store.createAsset({
        userId: DEMO_USER_ID,
        type,
        url: `/uploads/${filename}`,
        width: null,
        height: null,
        metadataJson: null,
      });

      assets.push(asset);
    }

    return NextResponse.json({ assets });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
