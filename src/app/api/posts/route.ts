import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/mock-store";
import { DEMO_USER_ID } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, body: postBody, assetIds, status } = body;

    if (!provider || !postBody) {
      return NextResponse.json(
        { error: "provider and body are required" },
        { status: 400 }
      );
    }

    const post = store.createPost({
      userId: DEMO_USER_ID,
      provider,
      body: postBody,
      assetIdsJson: assetIds ? JSON.stringify(assetIds) : null,
      status: status || "draft",
      scheduledAt: null,
      providerPostId: null,
      providerPostUrl: null,
      errorMessage: null,
    });

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Post creation error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const posts = store.getPostsByUser(DEMO_USER_ID);
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Posts fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
