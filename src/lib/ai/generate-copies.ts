import Anthropic from "@anthropic-ai/sdk";
import { Provider, Purpose, Tone, GeneratedCopyResult } from "@/types";

const PROVIDER_GUIDELINES: Record<Provider, string> = {
  x: "X (Twitter): 短め（280文字以内推奨）、要点を簡潔に、改行少なめ、ハッシュタグ2-3個まで",
  instagram:
    "Instagram: 情緒的な文章、適度な改行で読みやすく、ハッシュタグ多め（10-20個）、絵文字OK",
  tiktok:
    "TikTok: 短いフック（最初の一文で惹きつける）、視聴促進CTA、ハッシュタグ3-5個",
  linkedin:
    "LinkedIn: ビジネストーン、結論→背景→学びの構成、ハッシュタグ3-5個、プロフェッショナル",
};

const PURPOSE_MAP: Record<Purpose, string> = {
  marketing: "集客・プロモーション目的。行動喚起を含める",
  daily: "日常の共有。親近感と共感を重視",
  announcement: "告知・お知らせ。明確で正確な情報伝達",
};

const TONE_MAP: Record<Tone, string> = {
  polite: "丁寧で礼儀正しい",
  casual: "カジュアルで親しみやすい",
  professional: "プロフェッショナルで信頼感のある",
  friendly: "フレンドリーで温かい",
  energetic: "エネルギッシュで勢いのある",
};

function buildSystemPrompt(): string {
  return `あなたはSNS投稿の専門コピーライターです。

ルール:
- ユーザー原文を尊重しつつ、読みやすさと反応率を上げる
- NGワード・誇大表現・攻撃性を排除
- SNSごとに文化・文字量を最適化
- 必ず指定されたJSON形式で返す
- 各バリアントの特徴:
  - secure（保守）: 安全で無難、万人受けする表現
  - normal（標準）: バランスの取れた自然な表現
  - aggressive（攻め）: インパクト重視、注目を集める表現（ただし品位は保つ）`;
}

function buildUserPrompt(params: {
  baseText: string;
  purpose: Purpose;
  tone: Tone;
  ngWords: string[];
  provider: Provider;
  assetContext?: string;
}): string {
  const ngWordsStr =
    params.ngWords.length > 0
      ? `NGワード（絶対に使わないこと）: ${params.ngWords.join(", ")}`
      : "NGワード: なし";

  return `以下の条件でSNS投稿文を生成してください。

【原文】
${params.baseText}

【SNS】${PROVIDER_GUIDELINES[params.provider]}
【目的】${PURPOSE_MAP[params.purpose]}
【トーン】${TONE_MAP[params.tone]}
${ngWordsStr}
${params.assetContext ? `【画像/動画の説明】${params.assetContext}` : ""}

以下のJSON形式で返してください（JSONのみ、説明不要）:
{
  "provider": "${params.provider}",
  "variants": [
    {"variant":"secure","body":"...","hashtags":["..."],"hook":"...","cta":"..."},
    {"variant":"normal","body":"...","hashtags":["..."],"hook":"...","cta":"..."},
    {"variant":"aggressive","body":"...","hashtags":["..."],"hook":"...","cta":"..."}
  ]
}`;
}

export async function generateCopies(params: {
  baseText: string;
  purpose: Purpose;
  tone: Tone;
  ngWords: string[];
  providers: Provider[];
  assetContext?: string;
}): Promise<GeneratedCopyResult[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured");
  }

  const client = new Anthropic({ apiKey });
  const results: GeneratedCopyResult[] = [];

  for (const provider of params.providers) {
    const userPrompt = buildUserPrompt({
      baseText: params.baseText,
      purpose: params.purpose,
      tone: params.tone,
      ngWords: params.ngWords,
      provider,
      assetContext: params.assetContext,
    });

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: buildSystemPrompt(),
      messages: [{ role: "user", content: userPrompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error(`Failed to parse AI response for ${provider}`);
    }

    const parsed: GeneratedCopyResult = JSON.parse(jsonMatch[0]);

    // Verify no NG words in output
    for (const v of parsed.variants) {
      for (const ngWord of params.ngWords) {
        if (v.body.includes(ngWord)) {
          v.body = v.body.replaceAll(ngWord, "***");
        }
      }
    }

    results.push(parsed);
  }

  return results;
}
