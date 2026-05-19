"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loadResult, clearAnswers, clearResult } from "@/lib/storage";
import { WORK_DNA_TYPES } from "@/lib/workDnaTypes";
import { FREE_QUESTIONS } from "@/lib/questions";
import { buildComboComment, buildRecommendation } from "@/lib/scoring";
import type { DiagnosisResult } from "@/lib/types";

export default function ResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const r = loadResult();
    setResult(r);
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <main className="flex-1 flex items-center justify-center px-6">
        <p className="text-sm text-[var(--muted)]">読み込み中…</p>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="flex-1 px-6 py-20 max-w-xl mx-auto text-center">
        <h1 className="text-2xl font-bold mb-4">まだ診断結果がありません</h1>
        <p className="text-sm text-[var(--muted)] mb-8">
          先に35問の診断にご回答ください。
        </p>
        <Link
          href="/diagnosis"
          className="inline-flex items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] px-8 py-4 text-base font-medium"
        >
          診断を始める
        </Link>
      </main>
    );
  }

  const main = WORK_DNA_TYPES[result.main];
  const sub = WORK_DNA_TYPES[result.sub];
  const weak = WORK_DNA_TYPES[result.weakest];
  const combo = buildComboComment(result.main, result.sub);
  const recommendation = buildRecommendation(result.main, result.sub);

  const handleRetake = () => {
    clearAnswers();
    clearResult();
    router.push("/diagnosis");
  };

  return (
    <main className="flex-1">
      <section className="px-5 pt-10 pb-6 max-w-2xl mx-auto sm:pt-16">
        <p className="text-xs tracking-[0.2em] text-[var(--muted)] mb-3">
          YOUR WORK DNA
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-[var(--brand)]">
          あなたのWork DNA
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">
          あなたの回答パターンを9つの軸で整理し、会社員・副業・独立の3方向に落とし込んだ結果です。占いや断定ではなく、次の一歩を決めるための「たたき台」として読んでみてください。
        </p>
      </section>

      {/* メインタイプ */}
      <section className="px-5 max-w-2xl mx-auto">
        <div
          className={`bg-gradient-to-br ${main.accent} border rounded-3xl p-6 sm:p-8`}
        >
          <p className="text-xs font-semibold text-[var(--brand)]/70 tracking-widest">
            MAIN TYPE
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--brand)]">
            {main.name}
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--foreground)]">
            {main.oneLine}
          </p>
        </div>
      </section>

      {/* サブタイプ */}
      <section className="px-5 mt-4 max-w-2xl mx-auto">
        <div
          className={`bg-gradient-to-br ${sub.accent} border rounded-3xl p-5 sm:p-6`}
        >
          <p className="text-xs font-semibold text-[var(--brand)]/70 tracking-widest">
            SUB TYPE
          </p>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-[var(--brand)]">
            {sub.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]">
            {sub.oneLine}
          </p>
          <p className="mt-3 text-xs text-[var(--muted)] leading-relaxed">
            メインの「{main.name}」と組み合わせると、{sub.name}
            の要素が補助として効きます。
          </p>
        </div>
      </section>

      {/* 組み合わせコメント（メイン × サブ） */}
      <section className="px-5 mt-4 max-w-2xl mx-auto">
        <div className="bg-white border border-[var(--border)] rounded-3xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <p className="text-xs font-semibold text-[var(--accent)] tracking-widest">
            2つの強みの使い方
          </p>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-[var(--brand)]">
            {combo.headline}
          </h3>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--foreground)]">
            {combo.detail}
          </p>
        </div>
      </section>

      {/* 今のあなたにおすすめの一手 */}
      <section className="px-5 mt-4 max-w-2xl mx-auto">
        <div
          className={`bg-gradient-to-br ${recommendation.content.accent} border-2 rounded-3xl p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.04)]`}
        >
          <p className="text-xs font-semibold text-[var(--brand)]/70 tracking-widest">
            今のあなたにおすすめの一手
          </p>
          <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--brand)]">
            {recommendation.content.label}
          </h3>
          <p className="mt-3 text-sm sm:text-base leading-relaxed font-medium text-[var(--brand)]">
            {recommendation.content.oneLine}
          </p>

          <div className="mt-5">
            <p className="text-xs font-semibold text-[var(--brand)]/70 mb-1">
              なぜこれが向いているか
            </p>
            <p className="text-sm leading-relaxed text-[var(--foreground)]">
              {recommendation.content.reason}
            </p>
          </div>

          <div className="mt-5 rounded-2xl bg-white/80 border border-white p-4">
            <p className="text-xs font-semibold text-[var(--accent)] mb-1">
              最初の具体アクション
            </p>
            <p className="text-sm leading-relaxed text-[var(--foreground)]">
              {recommendation.content.action}
            </p>
          </div>

          <p className="mt-4 text-[11px] text-[var(--brand)]/60 leading-relaxed">
            ※ あくまで「最初の一手」の提案です。下の「会社員 / 副業 / 独立」3セクションと合わせて読んでみてください。
          </p>
        </div>
      </section>

      {/* 性格・仕事の特徴 */}
      <SectionCard title="性格・仕事の特徴">
        <ul className="space-y-2">
          {main.traits.map((t) => (
            <li key={t} className="flex gap-2 items-start text-sm sm:text-base">
              <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
              <span className="leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      {/* 3方向 */}
      <section className="px-5 mt-6 max-w-2xl mx-auto">
        <h2 className="text-sm sm:text-base font-bold text-[var(--brand)]/80 mb-1">
          3つの方向で見ると
        </h2>
        <p className="text-xs text-[var(--muted)] mb-3 leading-relaxed">
          上の「おすすめの一手」とは別に、会社員・副業・独立それぞれで動く場合の具体イメージです。今すぐ全部やる必要はなく、頭の中の選択肢として読んでみてください。
        </p>
        <div className="space-y-4">
          <DirectionCard label="会社員として活かすなら" body={main.asEmployee} />
          <DirectionCard label="副業として始めるなら" body={main.asSideJob} />
          <DirectionCard
            label="独立を考えるなら"
            body={main.asIndependent}
          />
        </div>
      </section>

      <SectionCard title="向いている仕事・役割">
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {main.goodRoles.map((r) => (
            <li
              key={r}
              className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm"
            >
              {r}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard
        title="向いていない仕事・環境"
        subtitle={`スコアが最も低かったタイプ「${weak.name}」の傾向や、メインタイプと相性が悪い環境からの推定です。`}
      >
        <ul className="space-y-2">
          {[...main.badEnv, ...weak.badEnv.slice(0, 1)].map((t, i) => (
            <li
              key={`${t}-${i}`}
              className="flex gap-2 items-start text-sm sm:text-base"
            >
              <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
              <span className="leading-relaxed">{t}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="伸ばすべきスキル">
        <ul className="space-y-2">
          {main.growSkills.map((s) => (
            <li
              key={s}
              className="flex gap-2 items-start text-sm sm:text-base"
            >
              <span className="mt-1 inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="最初の30日アクションプラン">
        <ol className="space-y-2">
          {main.thirtyDayPlan.map((p, i) => (
            <li key={p} className="flex gap-3 items-start">
              <span className="flex-none w-7 h-7 rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className="text-sm sm:text-base leading-relaxed">{p}</span>
            </li>
          ))}
        </ol>
      </SectionCard>

      {/* スコア（参考） */}
      <SectionCard
        title="9タイプのスコア（参考）"
        subtitle="あなたの回答パターンを9タイプ別に数値化したものです。"
      >
        <ul className="space-y-2">
          {result.scores.map((s) => {
            const t = WORK_DNA_TYPES[s.typeId];
            const isMain = s.typeId === result.main;
            const isSub = s.typeId === result.sub;
            const min = Math.min(...result.scores.map((x) => x.score));
            const max = Math.max(...result.scores.map((x) => x.score));
            const range = max - min || 1;
            const pct = Math.round(((s.score - min) / range) * 100);
            return (
              <li
                key={s.typeId}
                className="rounded-xl border border-[var(--border)] bg-white p-3"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {t.name}
                    {isMain && (
                      <span className="ml-2 text-[10px] rounded-full bg-[var(--accent)] text-white px-2 py-0.5">
                        MAIN
                      </span>
                    )}
                    {isSub && (
                      <span className="ml-2 text-[10px] rounded-full bg-[var(--brand)] text-white px-2 py-0.5">
                        SUB
                      </span>
                    )}
                  </span>
                  <span className="text-xs tabular-nums text-[var(--muted)]">
                    {s.score.toFixed(1)}
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)]/70"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      {/* 自由記述（参考） */}
      {FREE_QUESTIONS.some((q) => (result.free[q.id] ?? "").trim().length > 0) && (
        <SectionCard
          title="あなたの自由記述（参考）"
          subtitle="このメモは、診断結果と合わせて読み返すための参考情報です。"
        >
          <div className="space-y-4">
            {FREE_QUESTIONS.map((q) => {
              const v = (result.free[q.id] ?? "").trim();
              if (!v) return null;
              return (
                <div key={q.id}>
                  <p className="text-xs text-[var(--muted)] mb-1">{q.text}</p>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap rounded-xl bg-[var(--background)] border border-[var(--border)] p-3">
                    {v}
                  </p>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      <section className="px-5 mt-10 mb-16 max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleRetake}
            className="rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] px-6 py-4 text-sm font-semibold transition active:scale-[0.98] hover:opacity-90"
          >
            もう一度診断する
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-white px-6 py-4 text-sm font-semibold text-[var(--brand)] transition active:scale-[0.98] hover:bg-gray-50"
          >
            トップに戻る
          </Link>
        </div>
        <p className="mt-6 text-xs text-[var(--muted)] leading-relaxed text-center">
          ※
          本診断は、Work
          DNAのMVP版です。今後、質問・診断ロジック・結果コメントは継続的に改善していきます。
        </p>
      </section>
    </main>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-5 mt-4 max-w-2xl mx-auto">
      <div className="bg-white border border-[var(--border)] rounded-3xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-[var(--brand)]">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
            {subtitle}
          </p>
        )}
        <div className="mt-4">{children}</div>
      </div>
    </section>
  );
}

function DirectionCard({ label, body }: { label: string; body: string }) {
  return (
    <div className="bg-white border border-[var(--border)] rounded-3xl p-5 sm:p-6">
      <p className="text-xs font-semibold text-[var(--accent)] tracking-widest">
        {label.toUpperCase()}
      </p>
      <p className="mt-1 text-base sm:text-lg font-bold text-[var(--brand)]">
        {label}
      </p>
      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--foreground)]">
        {body}
      </p>
    </div>
  );
}
