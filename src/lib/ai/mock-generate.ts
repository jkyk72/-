// Mock AI generation - works without ANTHROPIC_API_KEY
import { Provider, Purpose, Tone, GeneratedCopyResult } from "@/types";

const PROVIDER_TEMPLATES: Record<Provider, {
  maxLen: number;
  style: string;
  hashtagCount: number;
}> = {
  x: { maxLen: 280, style: "短め・要点・改行少なめ", hashtagCount: 3 },
  instagram: { maxLen: 2200, style: "情緒的・改行多め・ハッシュタグ多め", hashtagCount: 12 },
  tiktok: { maxLen: 300, style: "短いフック・視聴促進", hashtagCount: 5 },
  linkedin: { maxLen: 3000, style: "ビジネス・結論→背景→学び", hashtagCount: 4 },
};

const PURPOSE_HOOKS: Record<Purpose, string[]> = {
  marketing: ["見逃せないお知らせ", "知っていましたか？", "今だけの特別なご案内"],
  daily: ["今日の一コマ", "ふと思ったこと", "日常のひととき"],
  announcement: ["お知らせです", "ご報告があります", "新着情報"],
};

function generateVariants(
  baseText: string,
  provider: Provider,
  purpose: Purpose,
  tone: Tone,
  ngWords: string[]
): GeneratedCopyResult {
  const template = PROVIDER_TEMPLATES[provider];
  const hooks = PURPOSE_HOOKS[purpose];

  function filterNg(text: string): string {
    let result = text;
    for (const ng of ngWords) {
      result = result.replaceAll(ng, "***");
    }
    return result;
  }

  const commonHashtags: Record<Provider, string[]> = {
    x: ["SNS", "マーケティング", "AI"],
    instagram: ["SNS", "マーケティング", "AI", "ビジネス", "起業", "フリーランス", "副業", "仕事", "成長", "モチベーション", "インスタ", "日常"],
    tiktok: ["SNS", "マーケティング", "AI", "ビジネスTikTok", "おすすめ"],
    linkedin: ["AI", "マーケティング", "DX", "ビジネス"],
  };

  const secureBody = provider === "instagram"
    ? `${baseText}\n\n${tone === "polite" ? "ご覧いただきありがとうございます。" : "見てくれてありがとう！"}\n\nよろしければフォローお願いします。`
    : provider === "linkedin"
    ? `${baseText}\n\nこの取り組みについて、皆様のご意見をお聞かせいただければ幸いです。`
    : provider === "tiktok"
    ? `${baseText}\n\nフォローして最新情報をチェック！`
    : baseText;

  const normalBody = provider === "instagram"
    ? `✨ ${hooks[0]}\n\n${baseText}\n\n${tone === "casual" ? "良かったらいいね＆保存してね！" : "いいね・保存していただけると嬉しいです。"}`
    : provider === "linkedin"
    ? `【${hooks[2]}】\n\n${baseText}\n\nこの分野に興味のある方、ぜひコメントで意見交換しましょう。`
    : provider === "tiktok"
    ? `👀 ${hooks[1]}\n\n${baseText}\n\n気になったらフォロー＆いいね！`
    : `${hooks[0]}｜${baseText}`;

  const aggressiveBody = provider === "instagram"
    ? `🔥 ${hooks[1]}\n\n${baseText}\n\nこれ、知らないと損します。\n\n今すぐ保存して後で読み返して！\n\n詳しくはプロフィールのリンクへ👇`
    : provider === "linkedin"
    ? `${hooks[1]}\n\n${baseText}\n\nこのトレンドを見逃すと、競合に大きく差をつけられます。\n\n今すぐアクションを起こしましょう。詳細はDMまで。`
    : provider === "tiktok"
    ? `これ知ってた？👀\n\n${baseText}\n\n最後まで見ないと損するよ！\n\nフォローして続きをチェック！`
    : `⚡${hooks[1]}⚡\n\n${baseText}\n\n今すぐチェック👇`;

  return {
    provider,
    variants: [
      {
        variant: "secure",
        body: filterNg(secureBody),
        hashtags: commonHashtags[provider].slice(0, template.hashtagCount),
        hook: hooks[0],
        cta: "詳しくはプロフィールをご覧ください",
      },
      {
        variant: "normal",
        body: filterNg(normalBody),
        hashtags: commonHashtags[provider].slice(0, template.hashtagCount),
        hook: hooks[1],
        cta: "いいね・フォローお願いします",
      },
      {
        variant: "aggressive",
        body: filterNg(aggressiveBody),
        hashtags: commonHashtags[provider].slice(0, template.hashtagCount),
        hook: hooks[2],
        cta: "今すぐチェック！",
      },
    ],
  };
}

export function mockGenerateCopies(params: {
  baseText: string;
  purpose: Purpose;
  tone: Tone;
  ngWords: string[];
  providers: Provider[];
}): GeneratedCopyResult[] {
  return params.providers.map((provider) =>
    generateVariants(params.baseText, provider, params.purpose, params.tone, params.ngWords)
  );
}

export function mockGenerateEngagementComments(params: {
  targetHandle: string;
  targetDisplayName: string;
  tone: string;
}): { intent: string; text: string }[] {
  const name = params.targetDisplayName || params.targetHandle;
  const isCasual = ["casual", "friendly", "energetic"].includes(params.tone);

  return [
    {
      intent: "praise",
      text: isCasual
        ? `${name}さんの投稿、いつも参考になります！素晴らしい内容をありがとうございます😊`
        : `${name}様の発信、大変勉強になります。いつも質の高い情報をありがとうございます。`,
    },
    {
      intent: "question",
      text: isCasual
        ? `すごく興味深い内容ですね！ちなみに、この方法を実践するときのコツってありますか？`
        : `非常に興味深い内容です。実践される際に最も重要なポイントについて、もう少し詳しくお聞かせいただけますか？`,
    },
    {
      intent: "empathy",
      text: isCasual
        ? `めちゃくちゃ共感します！自分も同じことを感じていたので嬉しいです✨`
        : `まさに同じ課題意識を持っておりました。同じ方向を目指す仲間がいると心強いですね。`,
    },
  ];
}
