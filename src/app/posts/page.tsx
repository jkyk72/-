"use client";

import { useState, useEffect } from "react";
import { PROVIDERS } from "@/types";

interface Post {
  id: string;
  provider: string;
  body: string;
  status: string;
  scheduledAt: string | null;
  providerPostUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; color: string }> = {
  draft: { label: "下書き", color: "bg-gray-100 text-gray-800" },
  approved: { label: "承認済み", color: "bg-blue-100 text-blue-800" },
  scheduled: { label: "予約済み", color: "bg-yellow-100 text-yellow-800" },
  published: { label: "投稿済み", color: "bg-green-100 text-green-800" },
  failed: { label: "失敗", color: "bg-red-100 text-red-800" },
};

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts")
      .then((res) => res.json())
      .then((data) => setPosts(data.posts || []))
      .finally(() => setLoading(false));
  }, []);

  const retryPublish = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}/publish`, { method: "POST" });
    const data = await res.json();
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, ...data.post } : p))
    );
  };

  const providerLabel = (p: string) =>
    PROVIDERS.find((pr) => pr.value === p)?.label || p;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <h2 className="text-2xl font-bold mb-6">投稿一覧</h2>

      {posts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>投稿がありません</p>
          <p className="text-sm mt-1">投稿作成ページから新しい投稿を作成してください</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const sc = statusConfig[post.status] || statusConfig.draft;
            return (
              <div
                key={post.id}
                className="border rounded-lg p-4 bg-white"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {providerLabel(post.provider)}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${sc.color}`}
                    >
                      {sc.label}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(post.createdAt).toLocaleString("ja-JP")}
                  </span>
                </div>

                <p className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-3 mb-2">
                  {post.body}
                </p>

                {post.scheduledAt && (
                  <p className="text-xs text-yellow-600 mb-2">
                    予約: {new Date(post.scheduledAt).toLocaleString("ja-JP")}
                  </p>
                )}

                {post.errorMessage && (
                  <div className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded mb-2">
                    エラー: {post.errorMessage}
                  </div>
                )}

                {post.providerPostUrl && (
                  <a
                    href={post.providerPostUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline"
                  >
                    投稿を見る →
                  </a>
                )}

                {post.status === "failed" && (
                  <button
                    onClick={() => retryPublish(post.id)}
                    className="mt-2 px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    再実行
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
