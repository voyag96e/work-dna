export type TypeId =
  | "improver"
  | "systemizer"
  | "marketer"
  | "communicator"
  | "connector"
  | "strategist"
  | "craftsman"
  | "steward"
  | "driver";

export type ScaleAnswer = 1 | 2 | 3 | 4 | 5;

export type ScaleQuestion = {
  id: string;
  kind: "scale";
  text: string;
  weights: Partial<Record<TypeId, number>>;
};

export type FreeQuestion = {
  id: string;
  kind: "free";
  text: string;
  placeholder?: string;
};

export type Question = ScaleQuestion | FreeQuestion;

export type Answers = {
  scale: Record<string, ScaleAnswer | undefined>;
  free: Record<string, string>;
};

export type TypeScore = {
  typeId: TypeId;
  score: number;
};

export type DiagnosisResult = {
  main: TypeId;
  sub: TypeId;
  weakest: TypeId;
  scores: TypeScore[];
  free: Record<string, string>;
  createdAt: string;
};
