import type { Answers, DiagnosisResult } from "./types";

const ANSWERS_KEY = "workdna.answers.v1";
const RESULT_KEY = "workdna.result.v1";

export function emptyAnswers(): Answers {
  return { scale: {}, free: {} };
}

export function loadAnswers(): Answers {
  if (typeof window === "undefined") return emptyAnswers();
  try {
    const raw = window.localStorage.getItem(ANSWERS_KEY);
    if (!raw) return emptyAnswers();
    const parsed = JSON.parse(raw) as Answers;
    return {
      scale: parsed.scale ?? {},
      free: parsed.free ?? {},
    };
  } catch {
    return emptyAnswers();
  }
}

export function saveAnswers(answers: Answers): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANSWERS_KEY, JSON.stringify(answers));
  } catch {
    // ignore
  }
}

export function clearAnswers(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ANSWERS_KEY);
}

export function loadResult(): DiagnosisResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RESULT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DiagnosisResult;
  } catch {
    return null;
  }
}

export function saveResult(result: DiagnosisResult): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }
}

export function clearResult(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(RESULT_KEY);
}
