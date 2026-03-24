"use client";

import { useState } from "react";
import { PROVIDERS, PURPOSES, TONES, Provider, Purpose, Tone } from "@/types";

type Step = "create" | "generate" | "review";

interface GeneratedVariant {
  variant: string;
  body: string;
  hashtags: string[];
  hook: string;
  cta: string;
}

interface GenerateResult {
  provider: string;
  variants: GeneratedVariant[];
}

export default function CreatePage() {
  const [step, setStep] = useState<Step>("create");
  const [files, setFiles] = useState<File[]>([]);
  const [baseText, setBaseText] = useState("");
  const [purpose, setPurpose] = useState<Purpose>("daily");
  const [tone, setTone] = useState<Tone>("casual");
  const [ngWords, setNgWords] = useState("");
  const [selectedProviders, setSelectedProviders] = useState<Provider[]>(["x"]);
  const [loading, setLoading] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [results, setResults] = useState<GenerateResult[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>("x");
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, GeneratedVariant>
  >({});
  const [editedBodies, setEditedBodies] = useState<Record<string, string>>({});
  const [assetIds, setAssetIds] = useState<string[]>([]);
  const [publishStatus, setPublishStatus] = useState<Record<string, string>>({});

  const toggleProvider = (p: Provider) => {
    setSelectedProviders((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleUpload = async () => {
    if (files.length === 0) return [];
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    const res = await fetch("/api/assets/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    return data.assets?.map((a: { id: string }) => a.id) || [];
  };

  const handleGenerate = async () => {
    if (!baseText.trim() || selectedProviders.length === 0) return;
    setLoading(true);
    try {
      // Upload assets first
      const uploadedIds = await handleUpload();
      setAssetIds(uploadedIds);

      // Create draft
      const draftRes = await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseText,
          purpose,
          tone,
          ngWords: ngWords
            .split(",")
            .map((w) => w.trim())
            .filter(Boolean),
          providers: selectedProviders,
          assetIds: uploadedIds,
        }),
      });
      const draftData = await draftRes.json();
      setDraftId(draftData.draft.id);

      // Generate copies
      const genRes = await fetch(
        `/api/drafts/${draftData.draft.id}/generate`,
        { method: "POST" }
      );
      const genData = await genRes.json();
      setResults(genData.results);
      setSelectedTab(selectedProviders[0]);
      setStep("generate");
    } catch (error) {
      alert("生成に失敗しました。ANTHROPIC_API_KEYを確認してください。");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const selectVariant = (provider: string, variant: GeneratedVariant) => {
    setSelectedVariants((prev) => ({ ...prev, [provider]: variant }));
    setEditedBodies((prev) => ({ ...prev, [provider]: variant.body }));
  };

  const handleReview = () => {
    // Auto-select 'normal' variant for any provider that hasn't been selected
    const updated = { ...selectedVariants };
    for (const r of results) {
      if (!updated[r.provider]) {
        const normal = r.variants.find((v) => v.variant === "normal") || r.variants[0];
        updated[r.provider] = normal;
        setEditedBodies((prev) => ({ ...prev, [r.provider]: normal.body }));
      }
    }
    setSelectedVariants(updated);
    setStep("review");
  };

  const handlePublish = async (provider: string, mode: "now" | "draft" | "schedule") => {
    const variant = selectedVariants[provider];
    if (!variant) return;

    const body = editedBodies[provider] || variant.body;
    const hashtags = variant.hashtags.map((h) => `#${h}`).join(" ");
    const fullBody = `${body}\n\n${hashtags}`.trim();

    try {
      // Create post
      const postRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          body: fullBody,
          assetIds,
          status: mode === "draft" ? "draft" : "approved",
        }),
      });
      const postData = await postRes.json();

      if (mode === "now") {
        const pubRes = await fetch(`/api/posts/${postData.post.id}/publish`, {
          method: "POST",
        });
        const pubData = await pubRes.json();
        if (pubData.canPublish === false) {
          setPublishStatus((prev) => ({
            ...prev,
            [provider]: "copy",
          }));
        } else {
          setPublishStatus((prev) => ({
            ...prev,
            [provider]: "published",
          }));
        }
      } else if (mode === "schedule") {
        const scheduledAt = prompt("予約日時を入力 (例: 2025-01-01T12:00)");
        if (scheduledAt) {
          await fetch(`/api/posts/${postData.post.id}/schedule`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ scheduledAt }),
          });
          setPublishStatus((prev) => ({
            ...prev,
            [provider]: "scheduled",
          }));
        }
      } else {
        setPublishStatus((prev) => ({
          ...prev,
          [provider]: "draft_saved",
        }));
      }
    } catch (error) {
      console.error("Publish error:", error);
      setPublishStatus((prev) => ({
        ...prev,
        [provider]: "error",
      }));
    }
  };

  const variantLabel = (v: string) => {
    switch (v) {
      case "secure": return "保守";
      case "normal": return "標準";
      case "aggressive": return "攻め";
      default: return v;
    }
  };

  const providerLabel = (p: string) =>
    PROVIDERS.find((pr) => pr.value === p)?.label || p;

  // ===== STEP: CREATE =====
  if (step === "create") {
    return (
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold mb-6">投稿作成</h2>

        <div className="space-y-6">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">
              画像/動画アップロード
            </label>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {files.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {files.length}件のファイルが選択されています
              </p>
            )}
          </div>

          {/* Base Text */}
          <div>
            <label className="block text-sm font-medium mb-2">元文章</label>
            <textarea
              value={baseText}
              onChange={(e) => setBaseText(e.target.value)}
              rows={5}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="投稿したい内容を入力してください..."
            />
          </div>

          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">投稿先SNS</label>
            <div className="flex flex-wrap gap-2">
              {PROVIDERS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => toggleProvider(p.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    selectedProviders.includes(p.value)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium mb-2">目的</label>
            <div className="flex gap-2">
              {PURPOSES.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPurpose(p.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    purpose === p.value
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-sm font-medium mb-2">トーン</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTone(t.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    tone === t.value
                      ? "bg-purple-600 text-white border-purple-600"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* NG Words */}
          <div>
            <label className="block text-sm font-medium mb-2">
              NGワード（カンマ区切り）
            </label>
            <input
              type="text"
              value={ngWords}
              onChange={(e) => setNgWords(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="例: 最安値, 業界No.1, 絶対"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !baseText.trim() || selectedProviders.length === 0}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "AI生成中..." : "AI生成"}
          </button>
        </div>
      </div>
    );
  }

  // ===== STEP: GENERATE =====
  if (step === "generate") {
    return (
      <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">生成結果</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setStep("create")}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              戻る
            </button>
            <button
              onClick={handleReview}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              プレビューへ
            </button>
          </div>
        </div>

        {/* Provider Tabs */}
        <div className="flex gap-1 mb-6 border-b">
          {results.map((r) => (
            <button
              key={r.provider}
              onClick={() => setSelectedTab(r.provider)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                selectedTab === r.provider
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {providerLabel(r.provider)}
            </button>
          ))}
        </div>

        {/* Variants */}
        {results
          .filter((r) => r.provider === selectedTab)
          .map((r) => (
            <div key={r.provider} className="space-y-4">
              {r.variants.map((v) => (
                <div
                  key={v.variant}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    selectedVariants[r.provider]?.variant === v.variant
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => selectVariant(r.provider, v)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold px-3 py-1 rounded-full bg-gray-100">
                      {variantLabel(v.variant)}
                    </span>
                    {selectedVariants[r.provider]?.variant === v.variant && (
                      <span className="text-xs text-blue-600 font-medium">
                        選択中
                      </span>
                    )}
                  </div>
                  <p className="text-sm whitespace-pre-wrap mb-2">{v.body}</p>
                  {v.hashtags.length > 0 && (
                    <p className="text-xs text-blue-500">
                      {v.hashtags.map((h) => `#${h}`).join(" ")}
                    </p>
                  )}
                  {v.hook && (
                    <p className="text-xs text-gray-500 mt-1">
                      Hook: {v.hook}
                    </p>
                  )}
                  {v.cta && (
                    <p className="text-xs text-gray-500">CTA: {v.cta}</p>
                  )}
                </div>
              ))}
            </div>
          ))}
      </div>
    );
  }

  // ===== STEP: REVIEW =====
  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">プレビュー＆承認</h2>
        <button
          onClick={() => setStep("generate")}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          戻る
        </button>
      </div>

      <div className="space-y-6">
        {results.map((r) => {
          const variant = selectedVariants[r.provider];
          if (!variant) return null;
          const status = publishStatus[r.provider];

          return (
            <div key={r.provider} className="border rounded-lg p-6 bg-white">
              <h3 className="font-bold text-lg mb-3">
                {providerLabel(r.provider)}
              </h3>

              <textarea
                value={editedBodies[r.provider] || variant.body}
                onChange={(e) =>
                  setEditedBodies((prev) => ({
                    ...prev,
                    [r.provider]: e.target.value,
                  }))
                }
                rows={6}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm mb-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              <p className="text-xs text-blue-500 mb-4">
                {variant.hashtags.map((h) => `#${h}`).join(" ")}
              </p>

              {status && (
                <div
                  className={`mb-3 px-3 py-2 rounded text-sm ${
                    status === "published"
                      ? "bg-green-100 text-green-800"
                      : status === "scheduled"
                      ? "bg-yellow-100 text-yellow-800"
                      : status === "draft_saved"
                      ? "bg-gray-100 text-gray-800"
                      : status === "copy"
                      ? "bg-orange-100 text-orange-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {status === "published" && "投稿完了！"}
                  {status === "scheduled" && "予約完了！"}
                  {status === "draft_saved" && "下書き保存しました"}
                  {status === "copy" &&
                    "このSNSはAPI投稿未対応です。テキストをコピーしてSNSで直接投稿してください。"}
                  {status === "error" && "エラーが発生しました"}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => handlePublish(r.provider, "draft")}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  下書き保存
                </button>
                <button
                  onClick={() => handlePublish(r.provider, "schedule")}
                  className="px-4 py-2 text-sm bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                >
                  予約投稿
                </button>
                <button
                  onClick={() => handlePublish(r.provider, "now")}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  今すぐ投稿
                </button>
                <button
                  onClick={() => {
                    const text = `${editedBodies[r.provider] || variant.body}\n\n${variant.hashtags.map((h) => `#${h}`).join(" ")}`;
                    navigator.clipboard.writeText(text);
                    alert("クリップボードにコピーしました");
                  }}
                  className="px-4 py-2 text-sm border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50"
                >
                  コピー
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
