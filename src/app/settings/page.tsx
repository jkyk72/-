"use client";

import { useState } from "react";
import { TONES } from "@/types";

export default function SettingsPage() {
  const [defaultTone, setDefaultTone] = useState("casual");
  const [ngWords, setNgWords] = useState("最安値, 業界No.1, 絶対, 確実");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // MVP: save to localStorage
    localStorage.setItem(
      "sns-ai-settings",
      JSON.stringify({ defaultTone, ngWords })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">設定</h2>

      <div className="space-y-6">
        {/* SNS連携（将来） */}
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-medium mb-3">SNS連携</h3>
          <p className="text-sm text-gray-500">
            SNSアカウントの連携機能は今後のアップデートで追加予定です。
            現在はモック（テスト）モードで動作します。
          </p>
        </div>

        {/* Tone Preset */}
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-medium mb-3">デフォルトトーン</h3>
          <select
            value={defaultTone}
            onChange={(e) => setDefaultTone(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm w-full"
          >
            {TONES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* NG Words */}
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-medium mb-3">NGワード辞書</h3>
          <textarea
            value={ngWords}
            onChange={(e) => setNgWords(e.target.value)}
            rows={4}
            className="w-full border rounded-lg p-3 text-sm"
            placeholder="カンマ区切りで入力"
          />
          <p className="text-xs text-gray-500 mt-1">
            AI生成時に除外される単語リスト（カンマ区切り）
          </p>
        </div>

        {/* Notification (future) */}
        <div className="bg-white border rounded-lg p-6">
          <h3 className="font-medium mb-3">通知設定</h3>
          <p className="text-sm text-gray-500">
            通知機能は今後のアップデートで追加予定です。
          </p>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
        >
          {saved ? "保存しました！" : "保存"}
        </button>
      </div>
    </div>
  );
}
