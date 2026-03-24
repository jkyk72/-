import Anthropic from "@anthropic-ai/sdk";
import { Tone, Intent } from "@/types";

interface EngagementCommentParams {
  targetHandle: string;
  targetDisplayName: string;
  tone: Tone;
  ngWords: string[];
}

interface GeneratedComment {
  intent: Intent;
  text: string;
}

export async function generateEngagementComments(
  params: EngagementCommentParams
): Promise<GeneratedComment[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const client = new Anthropic({ apiKey });

  const toneMap: Record<string, string> = {
    polite: "丁寧",
    casual: "カジュアル",
    professional: "プロフェッショナル",
    friendly: "フレンドリー",
    energetic: "エネルギッシュ",
  };

  const ngWordsStr =
    params.ngWords.length > 0
      ? `NGワード（絶対に使わないこと）: ${params.ngWords.join(", ")}`
      : "";

  const prompt = `以下のSNSアカウントへのコメント案を3つ生成してください。

【対象アカウント】
ハンドル: ${params.targetHandle}
表示名: ${params.targetDisplayName || params.targetHandle}

【トーン】${toneMap[params.tone] || "カジュアル"}
${ngWordsStr}

以下のJSON形式で返してください（JSONのみ、説明不要）:
[
  {"intent":"praise","text":"（称賛・応援のコメント）"},
  {"intent":"question","text":"（質問・興味を示すコメント）"},
  {"intent":"empathy","text":"（共感・同意のコメント）"}
]`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    system:
      "あなたはSNSエンゲージメントの専門家です。自然で心のこもったコメントを提案してください。スパム的・機械的な表現は避けてください。NGワードは絶対に使わないでください。必ずJSON形式で返してください。",
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error("Failed to parse engagement comment response");
  }

  const parsed: GeneratedComment[] = JSON.parse(jsonMatch[0]);

  // Filter NG words
  for (const comment of parsed) {
    for (const ngWord of params.ngWords) {
      if (comment.text.includes(ngWord)) {
        comment.text = comment.text.replaceAll(ngWord, "***");
      }
    }
  }

  return parsed;
}
