import {
  ALL_TYPE_IDS,
  COMBO_META,
  RECOMMENDATIONS,
  WORK_DNA_TYPES,
} from "./workDnaTypes";
import type {
  RecommendationContent,
  RecommendationKind,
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

