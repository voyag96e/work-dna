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

type Step = number;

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

  const progressPct = Math.round((step / total) * 100);

  const isLast = step === total - 1;
  const isScale = current.kind === "scale";

  const canGoNext = isScale
    ? typeof answers.scale[current.id] === "number"
    : true;

  const handleSelectScale = (id: string, value: ScaleAnswer) => {
    setAnswers((prev) => ({
      ...prev,
      scale: { ...prev.scale, [id]: value },
    }));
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
      {/* Sticky header with progress */}
      <header className="sticky top-0 z-10 backdrop-blur bg-white/85 border-b border-[var(--border)]">
        <div className="max-w-2xl mx-auto px-5 sm:px-6 py-3 flex items-center gap-4">
          <Link
            href="/"
            className="text-[12px] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            ← トップ
          </Link>
          <div className="flex-1">
            <div className="flex justify-between text-[10.5px] sm:text-[11px] text-[var(--muted)] mb-1.5 tabular-nums">
              <span>
                {Math.min(step + 1, total)} / {total}
                <span className="ml-1.5 tracking-normal text-[var(--muted)]">
                  {isScale ? "（5段階）" : "（自由記述・任意）"}
                </span>
              </span>
              <span>
                {answeredScale} / {scaleCount} 回答済
              </span>
            </div>
            <div className="h-1 rounded-full bg-zinc-100 overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <section className="flex-1 px-5 sm:px-6 py-8 sm:py-10 max-w-2xl w-full mx-auto">
        {step === 0 && (
          <p className="text-[12.5px] sm:text-[13px] leading-[1.85] text-[var(--muted)] mb-6">
            性格と仕事の地図を作るための、35の質問です（5段階 × 32問 + 自由記述 × 3問・約7分）。深く考えすぎず、直感で答えてください。
          </p>
        )}

        <div className="bg-white rounded-xl border border-[var(--border)] p-5 sm:p-7">
          <p className="text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[var(--muted)] uppercase mb-3">
            Q{step + 1}
            {isScale ? "" : " — Free text"}
          </p>
          <h2 className="text-[18px] sm:text-[20px] font-semibold leading-[1.6] tracking-tight text-[var(--foreground)]">
            {current.text}
          </h2>

          {isScale ? (
            <div className="mt-6 space-y-2">
              {([5, 4, 3, 2, 1] as ScaleAnswer[]).map((v) => {
                const selected = answers.scale[current.id] === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleSelectScale(current.id, v)}
                    className={[
                      "w-full text-left rounded-xl border px-4 py-3.5 text-[14px] sm:text-[15px] transition active:scale-[0.99]",
                      selected
                        ? "border-[var(--accent)] bg-blue-50/40 ring-1 ring-[var(--accent)]/30"
                        : "border-[var(--border)] bg-white hover:border-zinc-400",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={[
                          "flex-none w-6 h-6 rounded-md border flex items-center justify-center text-[11px] font-semibold tabular-nums",
                          selected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-[var(--border)] text-[var(--muted)]",
                        ].join(" ")}
                      >
                        {v}
                      </span>
                      <span className="text-[var(--foreground)]">
                        {SCALE_LABELS[v]}
                      </span>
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
                className="w-full rounded-lg border border-[var(--border)] bg-white p-3.5 text-[14px] sm:text-[15px] leading-[1.85] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition"
              />
              <p className="mt-2 text-[11.5px] text-[var(--muted)]">
                任意です。書かなくても結果は出ます。
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-lg border border-[var(--border)] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[var(--foreground)] disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-[0.98] hover:bg-zinc-50"
          >
            ← 前へ
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={handleFinish}
              className="rounded-lg bg-[var(--brand)] text-[var(--brand-foreground)] px-5 py-2.5 text-[13.5px] font-medium transition active:scale-[0.98] hover:opacity-90"
            >
              結果を見る →
            </button>
          ) : (
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
              className={[
                "rounded-lg px-5 py-2.5 text-[13.5px] font-medium transition active:scale-[0.98]",
                canGoNext
                  ? "bg-[var(--brand)] text-[var(--brand-foreground)] hover:opacity-90"
                  : "bg-zinc-100 text-[var(--muted)] cursor-not-allowed",
              ].join(" ")}
            >
              次へ →
            </button>
          )}
        </div>

        <p className="mt-8 text-center text-[11.5px] leading-[1.75] text-[var(--muted)]">
          回答は自動的にこの端末に保存されます。途中で閉じても続きから再開できます。
        </p>

        {isLast && answeredScale < scaleCount && (
          <p className="mt-3 text-center text-[11.5px] leading-[1.75] text-rose-600">
            あと {scaleCount - answeredScale}{" "}
            問、5段階評価で未回答です。「結果を見る」を押すと、その問題に戻ります。
          </p>
        )}
      </section>
    </main>
  );
}
