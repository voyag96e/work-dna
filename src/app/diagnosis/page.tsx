"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QUESTIONS, SCALE_LABELS, SCALE_QUESTIONS } from "@/lib/questions";
import {
  emptyAnswers,
  loadAnswers,
  saveAnswers,
  saveResult,
} from "@/lib/storage";
import { buildResult, isComplete } from "@/lib/scoring";
import type { Answers, ScaleAnswer } from "@/lib/types";

type Step = number; // 0 .. SCALE_QUESTIONS.length + FREE_QUESTIONS.length - 1

export default function DiagnosisPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(() => emptyAnswers());
  const [step, setStep] = useState<Step>(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setAnswers(loadAnswers());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveAnswers(answers);
  }, [answers, hydrated]);

  const total = QUESTIONS.length;
  const scaleCount = SCALE_QUESTIONS.length;
  const current = QUESTIONS[step];

  const answeredScale = useMemo(
    () =>
      SCALE_QUESTIONS.filter((q) => typeof answers.scale[q.id] === "number")
        .length,
    [answers],
  );

  const progressPct = Math.round(((step + 0) / total) * 100);

  const isLast = step === total - 1;
  const isScale = current.kind === "scale";

  const canGoNext = isScale
    ? typeof answers.scale[current.id] === "number"
    : true; // 自由記述は任意

  const handleSelectScale = (id: string, value: ScaleAnswer) => {
    setAnswers((prev) => ({
      ...prev,
      scale: { ...prev.scale, [id]: value },
    }));
    // タップしたら自動で次へ進める（最後の5段階質問が終わったら自由記述へ移動）
    setTimeout(() => {
      setStep((s) => Math.min(s + 1, total - 1));
    }, 150);
  };

  const handleChangeFree = (id: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      free: { ...prev.free, [id]: value },
    }));
  };

  const handleFinish = () => {
    if (!isComplete(answers)) {
      const firstUnanswered = SCALE_QUESTIONS.findIndex(
        (q) => typeof answers.scale[q.id] !== "number",
      );
      if (firstUnanswered >= 0) {
        setStep(firstUnanswered);
        return;
      }
    }
    const result = buildResult(answers);
    saveResult(result);
    router.push("/result");
  };

  if (!hydrated) {
    return (
      <main className="flex-1 flex items-center justify-center px-6">
        <p className="text-sm text-[var(--muted)]">読み込み中…</p>
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col">
      <header className="sticky top-0 z-10 backdrop-blur bg-[var(--background)]/85 border-b border-[var(--border)]">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition"
          >
            ← トップ
          </Link>
          <div className="flex-1">
            <div className="flex justify-between text-[10px] sm:text-xs text-[var(--muted)] mb-1">
              <span>
                {Math.min(step + 1, total)} / {total} 問
                {isScale ? "（5段階）" : "（自由記述・任意）"}
              </span>
              <span>{answeredScale} / {scaleCount} 回答済</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <section className="flex-1 px-5 py-8 max-w-2xl w-full mx-auto">
        <div className="bg-white rounded-3xl border border-[var(--border)] p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <p className="text-xs text-[var(--muted)] mb-3">
            Q{step + 1}
            {isScale ? "" : "（自由記述・任意）"}
          </p>
          <h2 className="text-lg sm:text-xl font-bold leading-relaxed text-[var(--foreground)]">
            {current.text}
          </h2>

          {isScale ? (
            <div className="mt-7 space-y-2">
              {([5, 4, 3, 2, 1] as ScaleAnswer[]).map((v) => {
                const selected = answers.scale[current.id] === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleSelectScale(current.id, v)}
                    className={[
                      "w-full text-left rounded-2xl border px-4 py-4 text-sm sm:text-base transition active:scale-[0.99]",
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)]/5 ring-2 ring-[var(--accent)]/30"
                        : "border-[var(--border)] bg-white hover:border-[var(--foreground)]/30",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={[
                          "flex-none w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-bold",
                          selected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-[var(--border)] text-[var(--muted)]",
                        ].join(" ")}
                      >
                        {v}
                      </span>
                      <span>{SCALE_LABELS[v]}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-6">
              <textarea
                value={answers.free[current.id] ?? ""}
                onChange={(e) => handleChangeFree(current.id, e.target.value)}
                placeholder={
                  (current as Extract<typeof current, { kind: "free" }>)
                    .placeholder ?? "自由に書いてください"
                }
                rows={5}
                className="w-full rounded-2xl border border-[var(--border)] bg-white p-4 text-sm sm:text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 focus:border-[var(--accent)]"
              />
              <p className="mt-2 text-xs text-[var(--muted)]">
                ※ 任意です。書かなくても診断結果は出ます。
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-full border border-[var(--border)] bg-white px-5 py-3 text-sm font-medium text-[var(--brand)] disabled:opacity-40 transition active:scale-[0.98]"
          >
            ← 前へ
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={handleFinish}
              className="rounded-full bg-[var(--brand)] text-[var(--brand-foreground)] px-6 py-3 text-sm font-semibold transition active:scale-[0.98] hover:opacity-90"
            >
              結果を見る →
            </button>
          ) : (
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
              className={[
                "rounded-full px-6 py-3 text-sm font-semibold transition active:scale-[0.98]",
                canGoNext
                  ? "bg-[var(--brand)] text-[var(--brand-foreground)] hover:opacity-90"
                  : "bg-[var(--border)] text-[var(--muted)]",
              ].join(" ")}
            >
              次へ →
            </button>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-[var(--muted)]">
          回答は自動的にこの端末に保存されます。途中で閉じても続きから再開できます。
        </p>

        {isLast && answeredScale < scaleCount && (
          <p className="mt-3 text-center text-xs text-rose-600">
            ※ あと {scaleCount - answeredScale}{" "}
            問、5段階評価で未回答のものがあります。「結果を見る」を押すと、その問題に戻ります。
          </p>
        )}
      </section>
    </main>
  );
}

