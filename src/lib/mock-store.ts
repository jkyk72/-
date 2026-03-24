// In-memory mock data store - no DB required
// This replaces Prisma for demo/visualization purposes

export interface MockAsset {
  id: string;
  userId: string;
  type: string;
  url: string;
  width: number | null;
  height: number | null;
  metadataJson: string | null;
  createdAt: Date;
}

export interface MockDraft {
  id: string;
  userId: string;
  baseText: string;
  purpose: string;
  tone: string;
  ngWordsJson: string | null;
  selectedProvidersJson: string;
  assetIds: string | null;
  createdAt: Date;
  generatedCopies: MockGeneratedCopy[];
}

export interface MockGeneratedCopy {
  id: string;
  draftId: string;
  provider: string;
  variant: string;
  body: string;
  hashtagsJson: string | null;
  hook: string | null;
  cta: string | null;
  createdAt: Date;
}

export interface MockPost {
  id: string;
  userId: string;
  provider: string;
  assetIdsJson: string | null;
  body: string;
  scheduledAt: Date | null;
  status: string;
  providerPostId: string | null;
  providerPostUrl: string | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockEngagementTarget {
  id: string;
  userId: string;
  provider: string;
  handle: string;
  displayName: string | null;
  source: string;
  score: number;
  lastInteractedAt: Date | null;
  createdAt: Date;
}

export interface MockEngagementSuggestion {
  id: string;
  userId: string;
  targetId: string;
  type: string;
  suggestionText: string | null;
  intent: string | null;
  status: string;
  approvedAt: Date | null;
  executedAt: Date | null;
  createdAt: Date;
  target?: MockEngagementTarget;
}

export interface MockAuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  payloadJson: string | null;
  createdAt: Date;
}

function genId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ========== SEED DATA ==========
const now = new Date();
const day = (n: number) => new Date(now.getTime() - n * 86400000);

const seedTargets: MockEngagementTarget[] = [
  {
    id: "tgt_001", userId: "demo-user-001", provider: "x",
    handle: "techblog_jp", displayName: "テックブログ編集部",
    source: "manual", score: 85, lastInteractedAt: day(5), createdAt: day(30),
  },
  {
    id: "tgt_002", userId: "demo-user-001", provider: "instagram",
    handle: "design_studio_tokyo", displayName: "デザインスタジオ東京",
    source: "csv", score: 72, lastInteractedAt: day(12), createdAt: day(25),
  },
  {
    id: "tgt_003", userId: "demo-user-001", provider: "x",
    handle: "startup_ceo", displayName: "スタートアップCEO田中",
    source: "manual", score: 90, lastInteractedAt: null, createdAt: day(20),
  },
  {
    id: "tgt_004", userId: "demo-user-001", provider: "linkedin",
    handle: "marketing_pro", displayName: "マーケティングの佐藤",
    source: "csv", score: 65, lastInteractedAt: day(3), createdAt: day(15),
  },
  {
    id: "tgt_005", userId: "demo-user-001", provider: "x",
    handle: "ai_researcher", displayName: "AI研究者 山田",
    source: "manual", score: 95, lastInteractedAt: day(20), createdAt: day(10),
  },
  {
    id: "tgt_006", userId: "demo-user-001", provider: "instagram",
    handle: "food_photographer", displayName: "料理フォトグラファー鈴木",
    source: "manual", score: 60, lastInteractedAt: day(7), createdAt: day(8),
  },
];

const seedSuggestions: MockEngagementSuggestion[] = [
  {
    id: "sug_001", userId: "demo-user-001", targetId: "tgt_003",
    type: "comment", suggestionText: "素晴らしい取り組みですね！スタートアップの成長戦略、とても参考になります。",
    intent: "praise", status: "pending", approvedAt: null, executedAt: null, createdAt: day(0),
  },
  {
    id: "sug_002", userId: "demo-user-001", targetId: "tgt_003",
    type: "comment", suggestionText: "この手法、弊社でも試してみたいです。具体的にどのくらいの期間で効果が出ましたか？",
    intent: "question", status: "pending", approvedAt: null, executedAt: null, createdAt: day(0),
  },
  {
    id: "sug_003", userId: "demo-user-001", targetId: "tgt_003",
    type: "comment", suggestionText: "まさに同じ課題を抱えていたので、すごく共感します。一緒に頑張りましょう！",
    intent: "empathy", status: "pending", approvedAt: null, executedAt: null, createdAt: day(0),
  },
  {
    id: "sug_004", userId: "demo-user-001", targetId: "tgt_005",
    type: "comment", suggestionText: "最新のAI論文の解説、いつも楽しみにしています！",
    intent: "praise", status: "approved", approvedAt: day(1), executedAt: null, createdAt: day(2),
  },
  {
    id: "sug_005", userId: "demo-user-001", targetId: "tgt_001",
    type: "comment", suggestionText: "この記事のアプローチ、実務でも使えそうです。ありがとうございます！",
    intent: "praise", status: "executed", approvedAt: day(4), executedAt: day(4), createdAt: day(5),
  },
];

const seedPosts: MockPost[] = [
  {
    id: "post_001", userId: "demo-user-001", provider: "x",
    assetIdsJson: null,
    body: "新しいブログ記事を公開しました！AIを活用したSNSマーケティングの最新トレンドをまとめています。ぜひご覧ください。\n\n#AI #SNSマーケティング #デジタルマーケティング",
    scheduledAt: null, status: "published",
    providerPostId: "mock_pub_001",
    providerPostUrl: "https://x.com/example/status/mock_pub_001",
    errorMessage: null,
    createdAt: day(3), updatedAt: day(3),
  },
  {
    id: "post_002", userId: "demo-user-001", provider: "instagram",
    assetIdsJson: null,
    body: "今日のランチは特別なパスタ🍝\n\n手作りのトマトソースと\n新鮮なバジルの組み合わせ。\n\nシンプルだけど、最高に美味しい一皿。\n\n#ランチ #パスタ #手作り料理 #イタリアン #グルメ #foodstagram #おうちごはん #料理好きな人と繋がりたい",
    scheduledAt: null, status: "published",
    providerPostId: "mock_pub_002",
    providerPostUrl: "https://instagram.com/p/mock_pub_002",
    errorMessage: null,
    createdAt: day(2), updatedAt: day(2),
  },
  {
    id: "post_003", userId: "demo-user-001", provider: "x",
    assetIdsJson: null,
    body: "来週のウェビナーのお知らせです。テーマは「2026年のSNS戦略」。無料で参加できます。お申し込みはプロフィールのリンクから！\n\n#ウェビナー #SNS戦略",
    scheduledAt: new Date(now.getTime() + 86400000 * 2),
    status: "scheduled",
    providerPostId: null, providerPostUrl: null, errorMessage: null,
    createdAt: day(1), updatedAt: day(1),
  },
  {
    id: "post_004", userId: "demo-user-001", provider: "linkedin",
    assetIdsJson: null,
    body: "【お知らせ】弊社のAIプロダクトが正式リリースされました。\n\nこの1年間、チーム一丸となって開発を進めてきた結果がようやく形になりました。\n\nSNSマーケティングの効率を劇的に改善するツールです。\n\n詳細はコメント欄にて。\n\n#AIプロダクト #SaaS #マーケティングテック",
    scheduledAt: null, status: "draft",
    providerPostId: null, providerPostUrl: null, errorMessage: null,
    createdAt: day(0), updatedAt: day(0),
  },
  {
    id: "post_005", userId: "demo-user-001", provider: "tiktok",
    assetIdsJson: null,
    body: "SNS運用で一番大事なこと、知ってる？👀\n\n答えは...エンゲージメント！\n\nフォロワー数より大事な理由を解説します\n\n#SNS運用 #マーケティング #ビジネスTikTok",
    scheduledAt: null, status: "failed",
    providerPostId: null, providerPostUrl: null,
    errorMessage: "tiktok does not support direct publishing",
    createdAt: day(1), updatedAt: day(1),
  },
];

const seedDrafts: MockDraft[] = [
  {
    id: "draft_001", userId: "demo-user-001",
    baseText: "新しいAIツールをリリースしました。SNS投稿を自動で最適化してくれるサービスです。",
    purpose: "announcement", tone: "professional",
    ngWordsJson: JSON.stringify(["最安値", "業界No.1"]),
    selectedProvidersJson: JSON.stringify(["x", "instagram", "linkedin"]),
    assetIds: null, createdAt: day(1),
    generatedCopies: [
      {
        id: "gc_001", draftId: "draft_001", provider: "x", variant: "secure",
        body: "新しいAIツールをリリースしました。SNS投稿の作成をサポートするサービスです。ぜひお試しください。",
        hashtagsJson: JSON.stringify(["AI", "SNS", "新サービス"]),
        hook: "新サービスのお知らせ", cta: "プロフィールのリンクからお試しください", createdAt: day(1),
      },
      {
        id: "gc_002", draftId: "draft_001", provider: "x", variant: "normal",
        body: "【新リリース】AIがSNS投稿を最適化するツールを公開しました！各SNSに最適な文章を自動生成。まずは無料でお試しを。",
        hashtagsJson: JSON.stringify(["AI", "SNSマーケティング", "新リリース"]),
        hook: "AIでSNS運用が変わる", cta: "無料でお試しください", createdAt: day(1),
      },
      {
        id: "gc_003", draftId: "draft_001", provider: "x", variant: "aggressive",
        body: "SNS運用、まだ手作業でやってるの？🤔\n\nAIが各SNSに最適化された投稿文を瞬時に生成。X、Instagram、LinkedIn、全部まとめて対応。\n\n今すぐチェック👇",
        hashtagsJson: JSON.stringify(["AI革命", "SNS自動化", "マーケティングDX"]),
        hook: "まだ手作業？", cta: "今すぐチェック", createdAt: day(1),
      },
      {
        id: "gc_004", draftId: "draft_001", provider: "instagram", variant: "secure",
        body: "新しいサービスをリリースしました✨\n\nAIがSNS投稿の作成を\nお手伝いするツールです。\n\n各SNSに合わせた文章を\n自動で生成してくれます。\n\nプロフィールのリンクから\nぜひお試しください。",
        hashtagsJson: JSON.stringify(["AI", "SNS", "新サービス", "テクノロジー", "マーケティング", "ビジネス", "起業", "スタートアップ", "デジタル", "便利ツール"]),
        hook: "新サービスのお知らせ", cta: "プロフィールリンクへ", createdAt: day(1),
      },
      {
        id: "gc_005", draftId: "draft_001", provider: "instagram", variant: "normal",
        body: "📢 AIでSNS運用が変わる\n\n新しいツールをリリースしました！\n\nAIが各SNSに最適化された\n投稿文を自動生成。\n\n✅ X用の簡潔な文章\n✅ Instagram用の情緒的な文章\n✅ LinkedIn用のビジネス文章\n\n全部AIにおまかせ。\n\n詳細はプロフィールのリンクへ✨",
        hashtagsJson: JSON.stringify(["AI", "SNSマーケティング", "新リリース", "マーケティングツール", "コンテンツマーケティング", "デジタルマーケティング", "ビジネス", "起業家", "SNS運用", "自動化", "テック", "便利"]),
        hook: "AIでSNS運用が変わる", cta: "プロフィールリンクへ", createdAt: day(1),
      },
      {
        id: "gc_006", draftId: "draft_001", provider: "instagram", variant: "aggressive",
        body: "🔥 SNS投稿、もう悩まない\n\nAIが全部やってくれるから。\n\nたった3秒で\n各SNSに最適化された投稿文が完成。\n\nX → 簡潔でバズる文章\nInstagram → 魅力的なストーリー\nLinkedIn → 信頼感あるビジネス文\n\n使わない理由、ある？\n\n👇 プロフィールのリンクから",
        hashtagsJson: JSON.stringify(["AI", "SNS革命", "マーケティングDX", "自動化", "最新テック", "ビジネスハック", "SNS運用", "コンテンツ", "起業", "フリーランス", "副業", "稼ぐ力"]),
        hook: "もう悩まない", cta: "プロフィールリンクから今すぐ", createdAt: day(1),
      },
      {
        id: "gc_007", draftId: "draft_001", provider: "linkedin", variant: "secure",
        body: "新しいAIサービスをリリースしました。\n\nSNS投稿の作成をAIがサポートするツールです。各プラットフォームの特性に合わせた文章を自動生成し、マーケティング担当者の業務効率化に貢献します。\n\nご興味のある方はお気軽にご連絡ください。",
        hashtagsJson: JSON.stringify(["AI", "マーケティングテック", "SaaS"]),
        hook: "新サービスリリース", cta: "お気軽にご連絡ください", createdAt: day(1),
      },
      {
        id: "gc_008", draftId: "draft_001", provider: "linkedin", variant: "normal",
        body: "AIがSNSマーケティングを変える — 新サービスをリリースしました。\n\n【課題】SNS運用は各プラットフォームごとに最適な表現が異なり、担当者の負担が大きい。\n\n【解決策】AIが原文をベースに、X・Instagram・LinkedInそれぞれに最適化された投稿文を自動生成。\n\n【成果】投稿作成時間を大幅に削減し、エンゲージメント率の向上も期待できます。\n\n詳細はコメント欄にてご案内します。",
        hashtagsJson: JSON.stringify(["AI", "SNSマーケティング", "DX", "SaaS", "マーケティング"]),
        hook: "AIがSNSマーケティングを変える", cta: "コメント欄をご覧ください", createdAt: day(1),
      },
      {
        id: "gc_009", draftId: "draft_001", provider: "linkedin", variant: "aggressive",
        body: "SNS運用に毎日何時間使っていますか？\n\n多くのマーケティング担当者が「投稿文の作成」に最も時間を費やしています。しかも、各SNSで求められるトーンは全く違う。\n\nこの課題を解決するAIツールを本日リリースしました。\n\n原文を入力するだけで、各SNSに最適化された3パターンの投稿文を瞬時に生成。保守的な表現から攻めた表現まで、状況に合わせて選択できます。\n\nすでに複数のマーケティングチームでテスト運用を実施し、投稿作成時間の削減を実現しています。\n\n興味のある方、DMでお気軽にご連絡ください。",
        hashtagsJson: JSON.stringify(["AI", "マーケティングDX", "生産性向上", "SaaS", "SNS戦略"]),
        hook: "SNS運用に何時間使っていますか？", cta: "DMでご連絡ください", createdAt: day(1),
      },
    ],
  },
];

// ========== STORE ==========
class MockStore {
  assets: MockAsset[] = [];
  drafts: MockDraft[] = [...seedDrafts];
  posts: MockPost[] = [...seedPosts];
  targets: MockEngagementTarget[] = [...seedTargets];
  suggestions: MockEngagementSuggestion[] = [...seedSuggestions];
  auditLogs: MockAuditLog[] = [];

  // Assets
  createAsset(data: Omit<MockAsset, "id" | "createdAt">): MockAsset {
    const asset: MockAsset = { ...data, id: genId(), createdAt: new Date() };
    this.assets.push(asset);
    return asset;
  }

  // Drafts
  createDraft(data: Omit<MockDraft, "id" | "createdAt" | "generatedCopies">): MockDraft {
    const draft: MockDraft = { ...data, id: genId(), createdAt: new Date(), generatedCopies: [] };
    this.drafts.push(draft);
    return draft;
  }

  getDraft(id: string): MockDraft | undefined {
    return this.drafts.find((d) => d.id === id);
  }

  getDraftsByUser(userId: string): MockDraft[] {
    return this.drafts.filter((d) => d.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  addGeneratedCopy(draftId: string, data: Omit<MockGeneratedCopy, "id" | "createdAt" | "draftId">): MockGeneratedCopy {
    const copy: MockGeneratedCopy = { ...data, id: genId(), draftId, createdAt: new Date() };
    const draft = this.getDraft(draftId);
    if (draft) draft.generatedCopies.push(copy);
    return copy;
  }

  // Posts
  createPost(data: Omit<MockPost, "id" | "createdAt" | "updatedAt">): MockPost {
    const post: MockPost = { ...data, id: genId(), createdAt: new Date(), updatedAt: new Date() };
    this.posts.push(post);
    return post;
  }

  getPost(id: string): MockPost | undefined {
    return this.posts.find((p) => p.id === id);
  }

  getPostsByUser(userId: string): MockPost[] {
    return this.posts.filter((p) => p.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  updatePost(id: string, data: Partial<MockPost>): MockPost | undefined {
    const post = this.posts.find((p) => p.id === id);
    if (post) {
      Object.assign(post, data, { updatedAt: new Date() });
    }
    return post;
  }

  getScheduledDuePosts(): MockPost[] {
    const now = new Date();
    return this.posts.filter((p) => p.status === "scheduled" && p.scheduledAt && p.scheduledAt <= now);
  }

  // Targets
  createTarget(data: Omit<MockEngagementTarget, "id" | "createdAt">): MockEngagementTarget {
    const target: MockEngagementTarget = { ...data, id: genId(), createdAt: new Date() };
    this.targets.push(target);
    return target;
  }

  getTargetsByUser(userId: string): MockEngagementTarget[] {
    return this.targets.filter((t) => t.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getTarget(id: string): MockEngagementTarget | undefined {
    return this.targets.find((t) => t.id === id);
  }

  updateTarget(id: string, data: Partial<MockEngagementTarget>): MockEngagementTarget | undefined {
    const target = this.targets.find((t) => t.id === id);
    if (target) Object.assign(target, data);
    return target;
  }

  getCandidates(userId: string, limit: number = 10): (MockEngagementTarget & { suggestions: MockEngagementSuggestion[] })[] {
    const targets = this.targets
      .filter((t) => t.userId === userId)
      .sort((a, b) => {
        const aTime = a.lastInteractedAt?.getTime() ?? 0;
        const bTime = b.lastInteractedAt?.getTime() ?? 0;
        if (aTime !== bTime) return aTime - bTime;
        return b.score - a.score;
      })
      .slice(0, limit);

    return targets.map((t) => ({
      ...t,
      suggestions: this.suggestions
        .filter((s) => s.targetId === t.id && ["pending", "approved"].includes(s.status))
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 3),
    }));
  }

  // Suggestions
  createSuggestion(data: Omit<MockEngagementSuggestion, "id" | "createdAt">): MockEngagementSuggestion {
    const suggestion: MockEngagementSuggestion = { ...data, id: genId(), createdAt: new Date() };
    this.suggestions.push(suggestion);
    return suggestion;
  }

  getSuggestion(id: string): MockEngagementSuggestion | undefined {
    return this.suggestions.find((s) => s.id === id);
  }

  updateSuggestion(id: string, data: Partial<MockEngagementSuggestion>): MockEngagementSuggestion | undefined {
    const suggestion = this.suggestions.find((s) => s.id === id);
    if (suggestion) Object.assign(suggestion, data);
    if (suggestion) {
      suggestion.target = this.getTarget(suggestion.targetId);
    }
    return suggestion;
  }

  // Audit
  createAuditLog(data: Omit<MockAuditLog, "id" | "createdAt">): MockAuditLog {
    const log: MockAuditLog = { ...data, id: genId(), createdAt: new Date() };
    this.auditLogs.push(log);
    return log;
  }
}

// Singleton
const globalForStore = globalThis as unknown as { mockStore: MockStore };
export const store = globalForStore.mockStore || new MockStore();
if (process.env.NODE_ENV !== "production") globalForStore.mockStore = store;
