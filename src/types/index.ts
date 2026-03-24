export type Provider = "x" | "instagram" | "tiktok" | "linkedin";

export type Variant = "secure" | "normal" | "aggressive";

export type Purpose = "marketing" | "daily" | "announcement";

export type Tone = "polite" | "casual" | "professional" | "friendly" | "energetic";

export type PostStatus = "draft" | "approved" | "scheduled" | "published" | "failed";

export type EngagementType = "like" | "comment";

export type Intent = "praise" | "question" | "empathy";

export type SuggestionStatus = "pending" | "approved" | "executed" | "skipped";

export type TargetSource = "manual" | "csv" | "api";

export interface GeneratedVariant {
  variant: Variant;
  body: string;
  hashtags: string[];
  hook: string;
  cta: string;
}

export interface GeneratedCopyResult {
  provider: Provider;
  variants: GeneratedVariant[];
}

export interface ConnectorCapabilities {
  canPublish: boolean;
  canSchedule: boolean;
}

export interface PublishResult {
  providerPostId: string;
  providerPostUrl: string;
}

export const PROVIDERS: { value: Provider; label: string }[] = [
  { value: "x", label: "X (Twitter)" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
];

export const PURPOSES: { value: Purpose; label: string }[] = [
  { value: "marketing", label: "集客" },
  { value: "daily", label: "日常" },
  { value: "announcement", label: "告知" },
];

export const TONES: { value: Tone; label: string }[] = [
  { value: "polite", label: "丁寧" },
  { value: "casual", label: "カジュアル" },
  { value: "professional", label: "プロフェッショナル" },
  { value: "friendly", label: "フレンドリー" },
  { value: "energetic", label: "エネルギッシュ" },
];
