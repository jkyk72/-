import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getConnector } from "@/lib/connectors";
import { Provider } from "@/types";

// Cron endpoint: publish scheduled posts that are due
export async function GET() {
  try {
    const now = new Date();

    const duePosts = await prisma.post.findMany({
      where: {
        status: "scheduled",
        scheduledAt: { lte: now },
      },
    });

    const results = [];

    for (const post of duePosts) {
      const connector = getConnector(post.provider as Provider);
      const caps = connector.capabilities();

      if (!caps.canPublish) {
        // Mark as failed since we can't actually publish
        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: "failed",
            errorMessage: `${post.provider} does not support direct publishing`,
          },
        });
        results.push({ id: post.id, status: "failed", reason: "canPublish=false" });
        continue;
      }

      try {
        const pubResult = await connector.publishPost({
          body: post.body,
          assets: post.assetIdsJson ? JSON.parse(post.assetIdsJson) : undefined,
        });

        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: "published",
            providerPostId: pubResult.providerPostId,
            providerPostUrl: pubResult.providerPostUrl,
          },
        });
        results.push({ id: post.id, status: "published" });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        await prisma.post.update({
          where: { id: post.id },
          data: { status: "failed", errorMessage: msg },
        });
        results.push({ id: post.id, status: "failed", reason: msg });
      }
    }

    return NextResponse.json({ processed: results.length, results });
  } catch (error) {
    console.error("Cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
