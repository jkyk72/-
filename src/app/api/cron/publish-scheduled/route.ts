import { NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { getConnector } from "@/lib/connectors";
import { Provider } from "@/types";

export async function GET() {
  try {
    const duePosts = store.getScheduledDuePosts();
    const results = [];

    for (const post of duePosts) {
      const connector = getConnector(post.provider as Provider);
      const caps = connector.capabilities();

      if (!caps.canPublish) {
        store.updatePost(post.id, {
          status: "failed",
          errorMessage: `${post.provider} does not support direct publishing`,
        });
        results.push({ id: post.id, status: "failed", reason: "canPublish=false" });
        continue;
      }

      try {
        const pubResult = await connector.publishPost({
          body: post.body,
          assets: post.assetIdsJson ? JSON.parse(post.assetIdsJson) : undefined,
        });

        store.updatePost(post.id, {
          status: "published",
          providerPostId: pubResult.providerPostId,
          providerPostUrl: pubResult.providerPostUrl,
        });
        results.push({ id: post.id, status: "published" });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        store.updatePost(post.id, { status: "failed", errorMessage: msg });
        results.push({ id: post.id, status: "failed", reason: msg });
      }
    }

    return NextResponse.json({ processed: results.length, results });
  } catch (error) {
    console.error("Cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
