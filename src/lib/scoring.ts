import {
  ALL_JOB_CATEGORY_IDS,
  ALL_TYPE_IDS,
  CATEGORY_TYPE_WEIGHTS,
  COMBO_META,
  JOB_CATEGORIES,
  JOB_EXPLORATION_BY_TYPE,
  PERSONALITY_FRAGMENTS,
  RECOMMENDATIONS,
  WORK_DNA_TYPES,
  WORK_STYLE_OPTIONS,
} from "./workDnaTypes";
import type {
  JobCategory,
  RecommendationContent,
  RecommendationKind,
  WorkStyleId,
  WorkStyleOption,
} from "./workDnaTypes";
import { SCALE_QUESTIONS } from "./questions";
import type { Answers, DiagnosisResult, TypeId, TypeScore } from "./types";

export function computeScores(answers: Answers): TypeScore[] {
  const totals: Record<TypeId, number> = {
    improver: 0,
    systemizer: 0,
    marketer: 0,
    communicator: 0,
    connector: 0,
    strategist: 0,
    craftsman: 0,
    steward: 0,
    driver: 0,
  };

  for (const q of SCALE_QUESTIONS) {
    const a = answers.scale[q.id];
    if (!a) continue;
    const centered = a - 3; // -2 .. +2
    for (const [typeId, w] of Object.entries(q.weights) as [TypeId, number][]) {
      totals[typeId] += centered * w;
    }
  }

  return ALL_TYPE_IDS.map((typeId) => ({ typeId, score: totals[typeId] })).sort(
    (a, b) => b.score - a.score,
  );
}

export function buildResult(answers: Answers): DiagnosisResult {
  const scores = computeScores(answers);
  return {
    main: scores[0].typeId,
    sub: scores[1].typeId,
    weakest: scores[scores.length - 1].typeId,
    scores,
    free: answers.free,
    createdAt: new Date().toISOString(),
  };
}

export function isComplete(answers: Answers): boolean {
  return SCALE_QUESTIONS.every((q) => typeof answers.scale[q.id] === "number");
}

export function progress(answers: Answers): { done: number; total: number } {
  const total = SCALE_QUESTIONS.length;
  const done = SCALE_QUESTIONS.filter(
    (q) => typeof answers.scale[q.id] === "number",
  ).length;
  return { done, total };
}

export type ComboComment = {
  headline: string;
  detail: string;
};

export function buildComboComment(main: TypeId, sub: TypeId): ComboComment {
  const mName = WORK_DNA_TYPES[main].name;
  const sName = WORK_DNA_TYPES[sub].name;
  const m = COMBO_META[main];
  const s = COMBO_META[sub];

  if (main === sub) {
    return {
      headline: `${mName} の傾向が、かなり強く出ています`,
      detail: `あなたは、${m.lead}、さらに${m.support}傾向が強く重なって出ています。同じ方向の力が2つ重なっているぶん、${m.arena}のように、その軸を一本化できる場所を選ぶと、中途半端なジェネラリストよりも深く戦えるはずです。`,
    };
  }

  return {
    headline: `${mName} × ${sName}`,
    detail: `あなたは、${m.lead}、${s.support}タイプです。「${m.axis}」に「${s.axis}」が重なるため、${m.arena}や、${s.arena}のように、両方の軸が活きる仕事で強みが出やすくなります。`,
  };
}

export type Recommendation = {
  kind: RecommendationKind;
  content: RecommendationContent;
};

export function buildRecommendation(main: TypeId, sub: TypeId): Recommendation {
  const kind = pickRecommendationKind(main, sub);
  return { kind, content: RECOMMENDATIONS[kind] };
}

function pickRecommendationKind(main: TypeId, sub: TypeId): RecommendationKind {
  // craftsman がメインなら、転職・副業・独立より先に「専門性強化」が王道
  if (main === "craftsman") return "skill";

  // 「派手に出ない × 専門性」の組合せは、独立より先に専門性を磨くフェーズ
  if (main === "steward" && sub === "craftsman") return "skill";

  // メインが独立志向で、サブが craftsman の場合は、
  // 独立に勢いで飛び込む前に、まず専門性を立てる方が安全
  if (sub === "craftsman" && COMBO_META[main].push === "independent") {
    return "skill";
  }

  const pushM = COMBO_META[main].push;
  const pushS = COMBO_META[sub].push;

  // 同じ方向で揃った場合は、その方向を強く推す
  if (pushM === pushS) {
    switch (pushM) {
      case "employee":
        return "currentJob";
      case "sideJob":
        return "sideJob";
      case "independent":
        return "independent";
      case "balanced":
        return "sideJob";
    }
  }

  // メインが独立志向、サブが副業志向 → 副業で実績を積みながら独立準備
  if (pushM === "independent" && pushS === "sideJob") return "independent";

  // それ以外（push が割れているケース）は「会社員＋副業」をデフォルトに
  return "sideJob";
}

// =====================================================
// 性格言語化：buildPersonalityNarrative
// メイン・サブ・最弱タイプから、5段落の文章を組み立てる。
// 文中ではタイプ名（improver / driver 等の和名）を出さず、
// 人物像として描写することで「あなたは〇〇型です」感を出さない。
// =====================================================
export type PersonalityNarrative = {
  paragraphs: string[];
};

export function buildPersonalityNarrative(
  result: DiagnosisResult,
): PersonalityNarrative {
  const m = PERSONALITY_FRAGMENTS[result.main];
  const s = PERSONALITY_FRAGMENTS[result.sub];
  const w = PERSONALITY_FRAGMENTS[result.weakest];

  const subDescriptor = s.coreTrait.replace(/タイプです。$/, "");
  const weakDescriptor = w.coreTrait.replace(/タイプです。$/, "");

  const p1 =
    `あなたの働き方の軸を、最初にひとことで言うと、こうです。${m.coreTrait} ` +
    `加えて、${subDescriptor}面も、あなたの中に同居しています。` +
    `これがあなたを「単純な1タイプ」に収めにくくしている部分です。`;

  const p2 = `思考の癖としては、${m.thinkingHabit} さらに、${s.thinkingHabit}`;

  const p3 =
    `実際の働き方のクセは、${m.workHabit} ` +
    `一方で、${s.workHabit} ` +
    `この2つを同時に活かせる仕事や役割を選べると、無理が少なく動けるはずです。`;

  const p4 =
    `気をつけたい癖も書いておきます。${m.shadow} ` +
    `また、${weakDescriptor}傾向を持つ人とは、価値観が噛み合いにくく見えがちですが、` +
    `自分にない強みを持つ存在として見られると、関係や仕事の幅は確実に広がります。`;

  const p5 =
    `ここまで読んで「当てはまる」と「ちょっと違う」が両方あったはずです。` +
    `これは絶対の性格ラベルではなく、「いまのあなたが、無理なく動かしやすい方向」を9つの軸で言語化したものです。` +
    `次に出てくる仕事カテゴリや職種候補を眺めながら、「これは自分っぽい」「これは違う」と仕分けるための地図として使ってみてください。`;

  return { paragraphs: [p1, p2, p3, p4, p5] };
}

// =====================================================
// 仕事探索：buildJobExploration
// natural / surprising / careful / workStyles / searchQueries を束ねて返す。
// =====================================================
export type JobExploration = {
  naturalJobs: string[];
  surprisingJobs: string[];
  carefulJobs: string[];
  workStyles: WorkStyleOption[];
  searchQueries: string[];
};

export function buildJobExploration(result: DiagnosisResult): JobExploration {
  const mainExp = JOB_EXPLORATION_BY_TYPE[result.main];
  const subExp = JOB_EXPLORATION_BY_TYPE[result.sub];
  const weakExp = JOB_EXPLORATION_BY_TYPE[result.weakest];

  const naturalJobs = uniq([
    ...mainExp.naturalJobs,
    ...subExp.naturalJobs,
  ]).slice(0, 8);

  const surprisingJobs = uniq([
    ...mainExp.surprisingJobs,
    ...subExp.surprisingJobs.slice(0, 2),
  ]).slice(0, 7);

  // weakest タイプの natural を「軸からは遠い領域」として careful に1件加える
  const weakestAsCaution = weakExp.naturalJobs
    .slice(0, 1)
    .map((j) => `${j}（自分の軸からは遠い領域）`);
  const carefulJobs = uniq([
    ...mainExp.carefulJobs,
    ...weakestAsCaution,
  ]).slice(0, 5);

  const searchQueries = uniq([
    ...mainExp.searchQueries,
    ...subExp.searchQueries,
  ]).slice(0, 8);

  const workStyles = pickWorkStyles(result);

  return {
    naturalJobs,
    surprisingJobs,
    carefulJobs,
    workStyles,
    searchQueries,
  };
}

function pickWorkStyles(result: DiagnosisResult): WorkStyleOption[] {
  const mainStyles = workStylesFor(result.main);
  const subStyles = workStylesFor(result.sub);

  const picked: WorkStyleId[] = [];
  for (const id of [...mainStyles, ...subStyles]) {
    if (!picked.includes(id)) picked.push(id);
    if (picked.length >= 4) break;
  }

  return picked.map((id) => WORK_STYLE_OPTIONS[id]);
}

function workStylesFor(typeId: TypeId): WorkStyleId[] {
  switch (typeId) {
    case "improver":
      return ["employee", "rightHand", "project"];
    case "systemizer":
      return ["freelance", "sideJob", "project"];
    case "marketer":
      return ["sideJob", "freelance", "specialist"];
    case "communicator":
      return ["sideJob", "freelance", "ownProduct"];
    case "connector":
      return ["startup", "employee", "project"];
    case "strategist":
      return ["specialist", "rightHand", "freelance"];
    case "craftsman":
      return ["specialist", "freelance", "employee"];
    case "steward":
      return ["employee", "rightHand", "sideJob"];
    case "driver":
      return ["startup", "ownProduct", "freelance"];
  }
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

// =====================================================
// 仕事カテゴリの相性ハイライト：buildHighlightedCategories
// 9タイプスコア × カテゴリ重み で各カテゴリのスコアを計算し、上位3つに印を付ける。
// 結果は ALL_JOB_CATEGORY_IDS の順序で返すので、UI 側はそのまま順番に描画できる。
// =====================================================
export type CategoryHighlight = {
  category: JobCategory;
  score: number;
  isTop3: boolean;
};

export function buildHighlightedCategories(
  result: DiagnosisResult,
): CategoryHighlight[] {
  const scoreByType = {} as Record<TypeId, number>;
  for (const s of result.scores) {
    scoreByType[s.typeId] = s.score;
  }

  const scored = ALL_JOB_CATEGORY_IDS.map((catId) => {
    const weights = CATEGORY_TYPE_WEIGHTS[catId];
    let s = 0;
    for (const [typeId, w] of Object.entries(weights)) {
      if (w === undefined) continue;
      s += (scoreByType[typeId as TypeId] ?? 0) * w;
    }
    return { id: catId, score: s };
  });

  const top3Ids = new Set(
    [...scored]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.id),
  );

  return scored.map((x) => ({
    category: JOB_CATEGORIES[x.id],
    score: x.score,
    isTop3: top3Ids.has(x.id),
  }));
}

