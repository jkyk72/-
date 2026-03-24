import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { getConnector } from "@/lib/connectors";
import { Provider } from "@/types";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const post = store.getPost(params.id);
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const connector = getConnector(post.provider as Provider);
    const caps = connector.capabilities();

    if (!caps.canPublish) {
      return NextResponse.json(
        {
          error: "This SNS does not support direct publishing. Use copy/paste instead.",
          canPublish: false,
        },
        { status: 400 }
      );
    }

    try {
      const result = await connector.publishPost({
        body: post.body,
        assets: post.assetIdsJson ? JSON.parse(post.assetIdsJson) : undefined,
      });

      const updated = store.updatePost(post.id, {
        status: "published",
        providerPostId: result.providerPostId,
        providerPostUrl: result.providerPostUrl,
      });

      return NextResponse.json({ post: updated });
    } catch (pubError: unknown) {
      const errorMessage = pubError instanceof Error ? pubError.message : "Unknown publish error";
      store.updatePost(post.id, {
        status: "failed",
        errorMessage,
      });
      return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
  } catch (error) {
    console.error("Publish error:", error);
    return NextResponse.json({ error: "Publish failed" }, { status: 500 });
  }
}
