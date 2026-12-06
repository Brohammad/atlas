export type LabEvent = {
  sessionId: string;
  name: string;
  at: string;
  data?: {
    correct?: boolean;
    index?: number;
    pre?: number;
    post?: number;
    hints?: number;
    ms?: number;
  };
};

export const ML_PREFIXES = [
  "line",
  "regression",
  "two",
  "resid",
  "rate",
  "baseline",
  "leak",
  "scale",
  "closed",
  "threshold",
  "confusion",
  "accuracy",
  "precision",
  "unseen",
  "f1",
  "sigmoid",
  "logloss",
  "trainlogloss",
  "logstep",
  "logafter",
  "unseenlogloss",
  "unseengrad",
  "logsecond",
  "logbias",
  "biasgrad",
  "biasstep",
  "biasafter",
  "jointstep",
  "jointafter",
  "jointagain",
  "jointscore",
  "withrow",
  "withstep",
  "flipcount",
  "flipstep",
  "flipscore",
  "stillup",
  "flatrow",
  "cutmoves",
] as const;

export type MlPrefix = (typeof ML_PREFIXES)[number];

export type GradientSession = {
  id: string;
  started: string;
  minutes: number | "—";
  pre: number | "—";
  post: number | "—";
  hints: number;
  count: number;
};

export type MlUnitSummary = {
  prefix: MlPrefix;
  started: boolean;
  correct: number;
  received: number;
  missIndexes: number[];
};

export type MlSession = {
  id: string;
  started: string;
  units: MlUnitSummary[];
};

function bySession(events: LabEvent[]): Map<string, LabEvent[]> {
  const map = new Map<string, LabEvent[]>();
  for (const event of events) {
    const list = map.get(event.sessionId) ?? [];
    list.push(event);
    map.set(event.sessionId, list);
  }
  return map;
}

export function groupGradientSessions(events: LabEvent[]): GradientSession[] {
  return [...bySession(events).entries()].map(([id, list]) => {
    const started = list[0]?.at ?? "";
    const done = [...list].reverse().find((event) => event.name === "lesson_completed");
    const preRight = list.filter((event) => event.name === "pre_answer" && event.data?.correct).length;
    const postRight = list.filter((event) => event.name === "post_answer" && event.data?.correct).length;
    const hintEvents = list.filter((event) => event.name === "hint").length;
    return {
      id,
      started,
      minutes: typeof done?.data?.ms === "number" ? Math.max(1, Math.round(done.data.ms / 60000)) : "—",
      pre: preRight || "—",
      post: typeof done?.data?.post === "number" ? done.data.post : postRight || "—",
      hints: typeof done?.data?.hints === "number" ? done.data.hints : hintEvents,
      count: list.length,
    };
  });
}

export function groupMlSessions(events: LabEvent[]): MlSession[] {
  return [...bySession(events).entries()].flatMap(([id, list]) => {
    const units = ML_PREFIXES.flatMap((prefix) => {
      const started = list.some((event) => event.name === `${prefix}_started`);
      const answers = list.filter((event) => event.name === `${prefix}_answer`);
      if (!started && answers.length === 0) return [];
      const missIndexes = answers.flatMap((event) => {
        if (event.data?.correct !== false || typeof event.data.index !== "number") return [];
        return [event.data.index];
      });
      return [
        {
          prefix,
          started,
          correct: answers.filter((event) => event.data?.correct === true).length,
          received: answers.length,
          missIndexes,
        },
      ];
    });
    if (units.length === 0) return [];
    return [{ id, started: list[0]?.at ?? "", units }];
  });
}
