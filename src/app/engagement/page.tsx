"use client";

import { useState, useEffect } from "react";
import { PROVIDERS, TONES } from "@/types";
import { getProviderUrl } from "@/lib/utils";

interface Target {
  id: string;
  provider: string;
  handle: string;
  displayName: string | null;
  source: string;
  score: number;
  lastInteractedAt: string | null;
  suggestions?: Suggestion[];
}

interface Suggestion {
  id: string;
  type: string;
  suggestionText: string;
  intent: string;
  status: string;
}

type Tab = "targets" | "today" | "history";

export default function EngagementPage() {
  const [tab, setTab] = useState<Tab>("targets");
  const [targets, setTargets] = useState<Target[]>([]);
  const [candidates, setCandidates] = useState<Target[]>([]);
  const [loading, setLoading] = useState(false);

  // Add target form
  const [newProvider, setNewProvider] = useState("x");
  const [newHandle, setNewHandle] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");

  // Suggestion generation
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [tone, setTone] = useState("casual");

  const fetchTargets = () => {
    fetch("/api/engagement/targets")
      .then((r) => r.json())
      .then((d) => setTargets(d.targets || []));
  };

  const fetchCandidates = () => {
    fetch("/api/engagement/today")
      .then((r) => r.json())
      .then((d) => setCandidates(d.candidates || []));
  };

  useEffect(() => {
    fetchTargets();
    fetchCandidates();
  }, []);

  const addTarget = async () => {
    if (!newHandle.trim()) return;
    await fetch("/api/engagement/targets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: newProvider,
        handle: newHandle,
        displayName: newDisplayName || null,
      }),
    });
    setNewHandle("");
    setNewDisplayName("");
    fetchTargets();
    fetchCandidates();
  };

  const importCsv = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/engagement/targets/import", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    alert(`${data.imported}件インポートしました`);
    fetchTargets();
    fetchCandidates();
  };

  const generateSuggestions = async (targetId: string) => {
    setGeneratingFor(targetId);
    try {
      const res = await fetch("/api/engagement/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId, tone }),
      });
      await res.json();
      fetchCandidates();
    } catch {
      alert("生成に失敗しました");
    } finally {
      setGeneratingFor(null);
    }
  };

  const approveSuggestion = async (id: string) => {
    await fetch(`/api/engagement/suggestions/${id}/approve`, {
      method: "POST",
    });
    fetchCandidates();
  };

  const executeSuggestion = async (id: string) => {
    await fetch(`/api/engagement/suggestions/${id}/execute`, {
      method: "POST",
    });
    fetchCandidates();
  };

  const providerLabel = (p: string) =>
    PROVIDERS.find((pr) => pr.value === p)?.label || p;

  const intentLabel = (i: string) => {
    switch (i) {
      case "praise": return "称賛";
      case "question": return "質問";
      case "empathy": return "共感";
      default: return i;
    }
  };

  return (
    <div className="max-w-4xl">
      <h2 className="text-2xl font-bold mb-6">エンゲージメント</h2>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b">
        {([
          { key: "targets", label: "対象リスト" },
          { key: "today", label: "今日の候補" },
        ] as const).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ===== TARGETS TAB ===== */}
      {tab === "targets" && (
        <div>
          {/* Add Target Form */}
          <div className="bg-white border rounded-lg p-4 mb-6">
            <h3 className="font-medium mb-3">対象を追加</h3>
            <div className="flex gap-2 flex-wrap">
              <select
                value={newProvider}
                onChange={(e) => setNewProvider(e.target.value)}
                className="border rounded-lg px-3 py-2 text-sm"
              >
                {PROVIDERS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                placeholder="ハンドル名"
                className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[150px]"
              />
              <input
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                placeholder="表示名（任意）"
                className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[150px]"
              />
              <button
                onClick={addTarget}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                追加
              </button>
            </div>

            <div className="mt-3">
              <label className="text-xs text-gray-500 cursor-pointer">
                CSVインポート:
                <input
                  type="file"
                  accept=".csv"
                  className="ml-2"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importCsv(f);
                  }}
                />
              </label>
            </div>
          </div>

          {/* Target List */}
          <div className="space-y-2">
            {targets.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between bg-white border rounded-lg px-4 py-3"
              >
                <div>
                  <span className="text-sm font-medium">{t.displayName || t.handle}</span>
                  <span className="text-xs text-gray-500 ml-2">@{t.handle}</span>
                  <span className="text-xs text-gray-400 ml-2">
                    {providerLabel(t.provider)}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">
                    [{t.source}]
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {t.lastInteractedAt
                    ? `最終: ${new Date(t.lastInteractedAt).toLocaleDateString("ja-JP")}`
                    : "未交流"}
                </div>
              </div>
            ))}
            {targets.length === 0 && (
              <p className="text-center py-8 text-gray-500 text-sm">
                対象が登録されていません
              </p>
            )}
          </div>
        </div>
      )}

      {/* ===== TODAY TAB ===== */}
      {tab === "today" && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <label className="text-sm">トーン:</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="border rounded-lg px-3 py-1 text-sm"
            >
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {candidates.map((c) => (
              <div key={c.id} className="bg-white border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="font-medium text-sm">
                      {c.displayName || c.handle}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      @{c.handle}
                    </span>
                    <span className="text-xs text-gray-400 ml-2">
                      {providerLabel(c.provider)}
                    </span>
                  </div>
                  <button
                    onClick={() => generateSuggestions(c.id)}
                    disabled={generatingFor === c.id}
                    className="px-3 py-1 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-300"
                  >
                    {generatingFor === c.id ? "生成中..." : "コメント案を生成"}
                  </button>
                </div>

                {/* Suggestions */}
                {c.suggestions && c.suggestions.length > 0 && (
                  <div className="space-y-2 mt-3 border-t pt-3">
                    {c.suggestions.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-start gap-3 bg-gray-50 rounded-lg p-3"
                      >
                        <div className="flex-1">
                          <span className="text-xs font-medium text-purple-600 mr-2">
                            {intentLabel(s.intent)}
                          </span>
                          <p className="text-sm mt-1">{s.suggestionText}</p>
                        </div>
                        <div className="flex flex-col gap-1">
                          {s.status === "pending" && (
                            <button
                              onClick={() => approveSuggestion(s.id)}
                              className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              承認
                            </button>
                          )}
                          {(s.status === "approved" || s.status === "pending") && (
                            <>
                              <a
                                href={getProviderUrl(c.provider, c.handle)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 text-center"
                              >
                                SNSへ移動
                              </a>
                              {s.status === "approved" && (
                                <button
                                  onClick={() => executeSuggestion(s.id)}
                                  className="px-2 py-1 text-xs bg-orange-500 text-white rounded hover:bg-orange-600"
                                >
                                  実行済み
                                </button>
                              )}
                            </>
                          )}
                          {s.status === "executed" && (
                            <span className="text-xs text-green-600 font-medium">
                              実行済み
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {candidates.length === 0 && (
              <p className="text-center py-8 text-gray-500 text-sm">
                対象を登録してください
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
