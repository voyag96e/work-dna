"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loadResult, clearAnswers, clearResult } from "@/lib/storage";
import { WORK_DNA_TYPES } from "@/lib/workDnaTypes";
import type { JobCategory } from "@/lib/workDnaTypes";
import { FREE_QUESTIONS } from "@/lib/questions";
import {
  buildComboComment,
  buildHighlightedCategories,
  buildJobExploration,
  buildPersonalityNarrative,
  buildRecommendation,
} from "@/lib/scoring";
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
        <h1 className="text-2xl font-semibold mb-3 tracking-tight">
          まだ診断結果がありません
        </h1>
        <p className="text-sm text-[var(--muted)] mb-8">
          先に35問の診断にご回答ください。
        </p>
        <Link
          href="/diagnosis"
          className="inline-flex items-center justify-center rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)] px-6 py-3 text-sm font-medium transition active:scale-[0.98] hover:opacity-90"
        >
          診断を始める
        </Link>
      </main>
    );
  }

  // 主役データ：性格言語化 / 仕事探索 / カテゴリハイライト
  const narrative = buildPersonalityNarrative(result);
  const exploration = buildJobExploration(result);
  const categories = buildHighlightedCategories(result);

  // 参考用（折りたたみ内で従来の診断結果を温存）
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
      {/* 1. ヘッダー */}
      <section className="px-5 sm:px-6 pt-12 pb-8 max-w-2xl mx-auto sm:pt-20">
        <p className="text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-4">
          Your Work Map
        </p>
        <h1 className="text-[28px] sm:text-[40px] font-semibold leading-[1.15] tracking-tight text-[var(--foreground)]">
          あなたの働き方の地図
        </h1>
        <p className="mt-5 text-[14px] sm:text-[15px] leading-[1.85] text-[var(--muted)]">
          占いや断定ではなく、回答パターンから「性格の言語化」と「仕事の選択肢」を整理したものです。
          答えではなく、自分の頭の中を地図にするためのたたき台として読んでみてください。
        </p>
      </section>

      {/* 2. 性格を言語化すると */}
      <Section title="あなたの性格を言語化すると" kicker="01 — Personality">
        <div className="space-y-5 text-[15px] sm:text-[15.5px] leading-[1.9] text-[var(--foreground)]">
          {narrative.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </Section>

      {/* 3. 世の中の仕事を役割で見る */}
      <Section
        title="世の中の仕事を役割で見る"
        kicker="02 — Job Categories"
        description="仕事を9つの役割で整理しました。あなたと相性が高そうな上位3カテゴリには印を付けています。「こんな仕事もあったのか」を見つけるための地図です。"
      >
        <div className="space-y-2.5">
          {categories.map((c) => (
            <CategoryCard
              key={c.category.id}
              category={c.category}
              highlight={c.isTop3}
            />
          ))}
        </div>
      </Section>

      {/* 4. あなたに近い仕事 */}
      <Section
        title="あなたに近い仕事"
        kicker="03 — Natural Fit"
        description="メインとサブの傾向から、自然に合いそうな職種・役割を抜き出しました。"
      >
        <JobList items={exploration.naturalJobs} />
      </Section>

      {/* 5. 意外と相性がありそうな仕事 */}
      <Section
        title="意外と相性がありそうな仕事"
        kicker="04 — Surprising Fit"
        description="本人は思いついていないかもしれないけれど、性格的には合いそうな領域です。「知らなかった仕事に出会う」目的で眺めてみてください。"
      >
        <JobList items={exploration.surprisingJobs} accent />
      </Section>

      {/* 6. 注意したい仕事・環境 */}
      <Section
        title="注意したい仕事・環境"
        kicker="05 — Watch Out"
        description="否定ではなく、選ぶときの注意点として。"
      >
        <ul className="space-y-2">
          {exploration.carefulJobs.map((c) => (
            <li
              key={c}
              className="flex gap-3 items-start text-[14px] sm:text-[15px] leading-[1.8] text-[var(--foreground)]"
            >
              <span className="mt-[10px] flex-none w-1.5 h-1.5 rounded-full bg-zinc-400" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* 7. あなたに合いそうな働き方 */}
      <Section
        title="あなたに合いそうな働き方"
        kicker="06 — Work Style"
        description="会社員か独立かの二択ではなく、もう少し多様な選択肢から見てみるためのリストです。"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {exploration.workStyles.map((w) => (
            <div
              key={w.id}
              className="rounded-lg border border-[var(--border)] bg-white p-3.5 sm:p-4"
            >
              <p className="text-[14px] sm:text-[14.5px] font-medium text-[var(--foreground)]">
                {w.label}
              </p>
              <p className="mt-1.5 text-[12.5px] sm:text-[13px] leading-[1.7] text-[var(--muted)]">
                {w.description}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* 8. 最初に調べてみるとよい仕事 */}
      <Section
        title="最初に調べてみるとよい仕事"
        kicker="07 — What to Search Next"
        description="このページを閉じる前に、1〜2個だけでよいので、気になる言葉を実際に検索してみてください。タップで Google 検索を開きます。"
      >
        <div className="flex flex-wrap gap-2">
          {exploration.searchQueries.map((q) => (
            <a
              key={q}
              href={`https://www.google.com/search?q=${encodeURIComponent(q)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-md border border-[var(--border)] bg-white hover:border-[var(--accent)]/50 hover:text-[var(--accent)] transition-colors px-3 py-1.5 text-[13px] text-[var(--foreground)]"
            >
              {q}
            </a>
          ))}
        </div>
      </Section>

      {/* 9. 参考情報（従来の9タイプ診断結果） */}
      <section className="px-5 sm:px-6 mt-14 max-w-2xl mx-auto">
        <details className="group rounded-xl border border-[var(--border)] bg-white open:bg-zinc-50/40 transition-colors">
          <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden px-4 sm:px-5 py-4 select-none">
            <div>
              <p className="text-[10.5px] tracking-[0.22em] text-[var(--muted)] uppercase">
                Reference
              </p>
              <p className="mt-1 text-[14.5px] font-medium text-[var(--foreground)]">
                従来の9タイプ診断の結果（タップで展開）
              </p>
            </div>
            <span className="text-[var(--muted)] text-sm transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>

          <div className="border-t border-[var(--border)] px-4 sm:px-5 py-5 space-y-7">
            <ReferenceBlock
              label="Main Type"
              value={main.name}
              note={main.oneLine}
            />
            <ReferenceBlock
              label="Sub Type"
              value={sub.name}
              note={sub.oneLine}
            />

            <ReferenceBlock
              label="Main × Sub の組み合わせ"
              value={combo.headline}
              note={combo.detail}
            />

            <ReferenceBlock
              label="今のあなたにおすすめの一手"
              value={recommendation.content.label}
              note={recommendation.content.oneLine}
            >
              <div className="mt-3 space-y-2 text-[13px] leading-[1.75] text-[var(--foreground)]">
                <p>
                  <span className="text-[var(--muted)]">なぜ：</span>
                  {recommendation.content.reason}
                </p>
                <p>
                  <span className="text-[var(--muted)]">最初の一手：</span>
                  {recommendation.content.action}
                </p>
              </div>
            </ReferenceBlock>

            <ReferenceBlock label="性格・仕事の特徴">
              <ul className="mt-2 space-y-2 text-[13px] leading-[1.75] text-[var(--foreground)]">
                {main.traits.map((t) => (
                  <li key={t} className="flex gap-2 items-start">
                    <span className="mt-[9px] flex-none w-1 h-1 rounded-full bg-zinc-400" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </ReferenceBlock>

            <ReferenceBlock label="会社員 / 副業 / 独立で見ると">
              <div className="mt-2 space-y-2.5">
                <DirectionItem
                  label="会社員として活かすなら"
                  body={main.asEmployee}
                />
                <DirectionItem
                  label="副業として始めるなら"
                  body={main.asSideJob}
                />
                <DirectionItem
                  label="独立を考えるなら"
                  body={main.asIndependent}
                />
              </div>
            </ReferenceBlock>

            <ReferenceBlock label="向いている仕事・役割">
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[13px]">
                {main.goodRoles.map((r) => (
                  <li
                    key={r}
                    className="rounded-md border border-[var(--border)] bg-white px-2.5 py-1.5"
                  >
                    {r}
                  </li>
                ))}
              </ul>
            </ReferenceBlock>

            <ReferenceBlock
              label="向いていない仕事・環境"
              note={`スコアが最も低かった「${weak.name}」傾向や、相性が悪い環境からの推定です。`}
            >
              <ul className="mt-2 space-y-2 text-[13px] leading-[1.75] text-[var(--foreground)]">
                {[...main.badEnv, ...weak.badEnv.slice(0, 1)].map((t, i) => (
                  <li key={`${t}-${i}`} className="flex gap-2 items-start">
                    <span className="mt-[9px] flex-none w-1 h-1 rounded-full bg-rose-400" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </ReferenceBlock>

            <ReferenceBlock label="伸ばすべきスキル">
              <ul className="mt-2 space-y-2 text-[13px] leading-[1.75] text-[var(--foreground)]">
                {main.growSkills.map((s) => (
                  <li key={s} className="flex gap-2 items-start">
                    <span className="mt-[9px] flex-none w-1 h-1 rounded-full bg-emerald-500" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </ReferenceBlock>

            <ReferenceBlock label="最初の30日アクションプラン">
              <ol className="mt-2 space-y-2.5 text-[13px] leading-[1.75]">
                {main.thirtyDayPlan.map((p, i) => (
                  <li key={p} className="flex gap-2.5 items-start">
                    <span className="flex-none w-5 h-5 rounded-full bg-[var(--foreground)] text-white text-[10px] font-semibold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ol>
            </ReferenceBlock>

            <ReferenceBlock
              label="9タイプのスコア（相対表示）"
              note="あなたの回答パターンを9タイプ別に数値化したものです。"
            >
              <ul className="mt-2 space-y-2">
                {result.scores.map((s) => {
                  const t = WORK_DNA_TYPES[s.typeId];
                  const isMain = s.typeId === result.main;
                  const isSub = s.typeId === result.sub;
                  const min = Math.min(...result.scores.map((x) => x.score));
                  const max = Math.max(...result.scores.map((x) => x.score));
                  const range = max - min || 1;
                  const pct = Math.round(((s.score - min) / range) * 100);
                  return (
                    <li key={s.typeId} className="text-[13px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[var(--foreground)]">
                          {t.name}
                          {isMain && (
                            <span className="ml-2 inline-block align-middle text-[9px] tracking-widest rounded bg-[var(--accent)] text-white px-1.5 py-[2px] font-semibold">
                              MAIN
                            </span>
                          )}
                          {isSub && (
                            <span className="ml-2 inline-block align-middle text-[9px] tracking-widest rounded bg-zinc-700 text-white px-1.5 py-[2px] font-semibold">
                              SUB
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] tabular-nums text-[var(--muted)]">
                          {s.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 h-1 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full ${isMain ? "bg-[var(--accent)]" : "bg-zinc-400"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </ReferenceBlock>

            {FREE_QUESTIONS.some(
              (q) => (result.free[q.id] ?? "").trim().length > 0,
            ) && (
              <ReferenceBlock label="あなたの自由記述">
                <div className="mt-2 space-y-3">
                  {FREE_QUESTIONS.map((q) => {
                    const v = (result.free[q.id] ?? "").trim();
                    if (!v) return null;
                    return (
                      <div key={q.id}>
                        <p className="text-[11px] text-[var(--muted)] mb-1">
                          {q.text}
                        </p>
                        <p className="text-[13px] leading-[1.75] whitespace-pre-wrap rounded-md bg-zinc-50 border border-[var(--border)] p-3">
                          {v}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </ReferenceBlock>
            )}
          </div>
        </details>
      </section>

      {/* CTA */}
      <section className="px-5 sm:px-6 mt-12 mb-20 max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleRetake}
            className="rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)] px-5 py-3 text-[14px] font-medium transition active:scale-[0.98] hover:opacity-90"
          >
            もう一度診断する
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-white px-5 py-3 text-[14px] font-medium text-[var(--foreground)] transition active:scale-[0.98] hover:bg-zinc-50"
          >
            トップに戻る
          </Link>
        </div>
        <p className="mt-10 text-[11.5px] leading-[1.75] text-center text-[var(--muted)]">
          Work DNA は MVP 版です。質問・判定ロジック・結果コメントは継続的に改善していきます。
        </p>
      </section>
    </main>
  );
}

// =========================================
// 内部コンポーネント
// =========================================

function Section({
  title,
  kicker,
  description,
  children,
}: {
  title: string;
  kicker?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-5 sm:px-6 mt-12 sm:mt-16 max-w-2xl mx-auto">
      {kicker && (
        <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-3">
          {kicker}
        </p>
      )}
      <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight leading-tight text-[var(--foreground)]">
        {title}
      </h2>
      {description && (
        <p className="mt-2.5 text-[13px] sm:text-[14px] leading-[1.8] text-[var(--muted)]">
          {description}
        </p>
      )}
      <div className="mt-5 sm:mt-6">{children}</div>
    </section>
  );
}

function CategoryCard({
  category,
  highlight,
}: {
  category: JobCategory;
  highlight: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 sm:p-5 ${
        highlight
          ? "border-[var(--accent)]/40 ring-1 ring-[var(--accent)]/10"
          : "border-[var(--border)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] sm:text-[15.5px] font-medium text-[var(--foreground)]">
          {category.label}
        </h3>
        {highlight && (
          <span className="flex-none inline-flex items-center rounded-md bg-[var(--accent)]/10 text-[var(--accent)] text-[10px] tracking-[0.15em] font-semibold px-2 py-0.5">
            FIT
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[13px] sm:text-[13.5px] leading-[1.75] text-[var(--muted)]">
        {category.description}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {category.roles.map((r) => (
          <span
            key={r}
            className="inline-flex items-center rounded-md border border-[var(--border)] bg-white px-2 py-[3px] text-[11.5px] text-[var(--muted)]"
          >
            {r}
          </span>
        ))}
      </div>
    </div>
  );
}

function JobList({ items, accent }: { items: string[]; accent?: boolean }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {items.map((j) => (
        <li
          key={j}
          className={`rounded-md border px-3 py-2 text-[13.5px] sm:text-[14px] leading-[1.6] ${
            accent
              ? "border-[var(--accent)]/30 bg-blue-50/40 text-[var(--foreground)]"
              : "border-[var(--border)] bg-white text-[var(--foreground)]"
          }`}
        >
          {j}
        </li>
      ))}
    </ul>
  );
}

function ReferenceBlock({
  label,
  value,
  note,
  children,
}: {
  label: string;
  value?: string;
  note?: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10.5px] tracking-[0.18em] text-[var(--muted)] uppercase">
        {label}
      </p>
      {value && (
        <p className="mt-1 text-[14.5px] sm:text-[15px] font-medium text-[var(--foreground)]">
          {value}
        </p>
      )}
      {note && (
        <p className="mt-1 text-[13px] leading-[1.75] text-[var(--muted)]">
          {note}
        </p>
      )}
      {children}
    </div>
  );
}

function DirectionItem({ label, body }: { label: string; body: string }) {
  return (
    <div className="rounded-md border border-[var(--border)] bg-white p-3">
      <p className="text-[11px] font-semibold tracking-wide text-[var(--accent)]">
        {label}
      </p>
      <p className="mt-1 text-[13px] leading-[1.8] text-[var(--foreground)]">
        {body}
      </p>
    </div>
  );
}
