"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  REGRESSION_PATH_REVIEW_HREF,
  continueHref,
  firstOpenStep,
  REGRESSION_PATH_STEPS,
} from "@/lib/regression-path";
import { useEffect, useState } from "react";
import { LossChart } from "@/components/curve";
import { clearedCount, STORAGE_KEY, type Progress } from "@/components/lab-app";
import { runDescent } from "@/lib/descent";
import { REG_KEY, parseReg, regCleared, regressionStations, type RegRun } from "@/lib/classical";
import { BASELINE_KEY, parseBaseline } from "@/lib/baseline";
import { CLOSED_KEY, parseClosed } from "@/lib/closed";
import { LINE_KEY, lineCleared, lineQuestions, parseLine, type LineRun } from "@/lib/line";
import { LEAK_KEY, parseLeak } from "@/lib/leak";
import { SCALE_KEY, parseScale } from "@/lib/scale";
import { ACCURACY_KEY, parseAccuracy } from "@/lib/accuracy";
import { CONFUSION_KEY, parseConfusion } from "@/lib/confusion";
import { PRECISION_KEY, parsePrecision } from "@/lib/precision";
import { THRESHOLD_KEY, parseThreshold } from "@/lib/threshold";
import { F1_KEY, parseF1 } from "@/lib/f1";
import { LOGLOSS_KEY, parseLogLoss } from "@/lib/log-loss";
import { LOGAFTER_KEY, parseLogAfter } from "@/lib/log-after";
import { BIASAFTER_KEY, parseBiasAfter } from "@/lib/bias-after";
import { JOINTAFTER_KEY, parseJointAfter } from "@/lib/joint-after";
import { JOINTAGAIN_KEY, parseJointAgain } from "@/lib/joint-again";
import { JOINTSCORE_KEY, parseJointScore } from "@/lib/joint-score";
import { WITHROW_KEY, parseWithRow } from "@/lib/with-row";
import { WITHSTEP_KEY, parseWithStep } from "@/lib/with-step";
import { FLIPCOUNT_KEY, parseFlipCount } from "@/lib/flip-count";
import { FLIPSTEP_KEY, parseFlipStep } from "@/lib/flip-step";
import { FLIPSCORE_KEY, parseFlipScore } from "@/lib/flip-score";
import { STILLUP_KEY, parseStillUp } from "@/lib/still-up";
import { FLATROW_KEY, parseFlatRow } from "@/lib/flat-row";
import { CUTMOVES_KEY, parseCutMoves } from "@/lib/cut-moves";
import { JOINTSTEP_KEY, parseJointStep } from "@/lib/joint-step";
import { BIASGRAD_KEY, parseBiasGrad } from "@/lib/bias-grad";
import { BIASSTEP_KEY, parseBiasStep } from "@/lib/bias-step";
import { LOGBIAS_KEY, parseLogBias } from "@/lib/log-bias";
import { LOGSECOND_KEY, parseLogSecond } from "@/lib/log-second";
import { LOGSTEP_KEY, parseLogStep } from "@/lib/log-step";
import { TRAINLOGLOSS_KEY, parseTrainLogLoss } from "@/lib/train-logloss";
import { SIGMOID_KEY, parseSigmoid } from "@/lib/sigmoid";
import { UNSEEN_KEY, parseUnseen } from "@/lib/unseen";
import { UNSEENLOGLOSS_KEY, parseUnseenLogLoss } from "@/lib/unseen-logloss";
import { UNSEENGRAD_KEY, parseUnseenGrad } from "@/lib/unseen-grad";
import {
  CLASSIFICATION_PATH_STEPS,
  classificationContinueHref,
  firstClassificationStep,
} from "@/lib/classification-path";
import { RATE_KEY, parseRate } from "@/lib/rate";
import { RESID_KEY, parseResid } from "@/lib/resid";
import { TWO_KEY, parseTwo } from "@/lib/two";

const cta =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-paper";
const quiet =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-plate px-5 text-sm font-semibold text-ink";

const stations = ["understand", "predict", "experiment", "debug", "apply"] as const;

export function WebPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const refresh = () => setVisit((n) => n + 1);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  void visit;
  const sitting = pathname === "/" ? readSitting() : null;
  const line = pathname === "/" ? readLine() : null;
  const regression = pathname === "/" ? readReg() : null;
  const finished =
    pathname === "/"
      ? [
          line?.completedAt != null,
          labFinished(sitting),
          regression?.completedAt != null,
          readCompleted(TWO_KEY, parseTwo),
          readCompleted(RESID_KEY, parseResid),
          readCompleted(RATE_KEY, parseRate),
          readCompleted(BASELINE_KEY, parseBaseline),
          readCompleted(LEAK_KEY, parseLeak),
          readCompleted(SCALE_KEY, parseScale),
          readCompleted(CLOSED_KEY, parseClosed),
        ]
      : REGRESSION_PATH_STEPS.map(() => false);
  const next = firstOpenStep(finished);
  const nextHref = continueHref(finished);
  const regressionDone = next >= REGRESSION_PATH_STEPS.length;
  const classificationFinished =
    pathname === "/"
      ? [
          readCompleted(THRESHOLD_KEY, parseThreshold),
          readCompleted(CONFUSION_KEY, parseConfusion),
          readCompleted(ACCURACY_KEY, parseAccuracy),
          readCompleted(PRECISION_KEY, parsePrecision),
          readCompleted(UNSEEN_KEY, parseUnseen),
          readCompleted(F1_KEY, parseF1),
          readCompleted(SIGMOID_KEY, parseSigmoid),
          readCompleted(LOGLOSS_KEY, parseLogLoss),
          readCompleted(TRAINLOGLOSS_KEY, parseTrainLogLoss),
          readCompleted(LOGSTEP_KEY, parseLogStep),
          readCompleted(LOGAFTER_KEY, parseLogAfter),
          readCompleted(UNSEENLOGLOSS_KEY, parseUnseenLogLoss),
          readCompleted(UNSEENGRAD_KEY, parseUnseenGrad),
          readCompleted(LOGSECOND_KEY, parseLogSecond),
          readCompleted(LOGBIAS_KEY, parseLogBias),
          readCompleted(BIASGRAD_KEY, parseBiasGrad),
          readCompleted(BIASSTEP_KEY, parseBiasStep),
          readCompleted(BIASAFTER_KEY, parseBiasAfter),
          readCompleted(JOINTSTEP_KEY, parseJointStep),
          readCompleted(JOINTAFTER_KEY, parseJointAfter),
          readCompleted(JOINTAGAIN_KEY, parseJointAgain),
          readCompleted(JOINTSCORE_KEY, parseJointScore),
          readCompleted(WITHROW_KEY, parseWithRow),
          readCompleted(WITHSTEP_KEY, parseWithStep),
          readCompleted(FLIPCOUNT_KEY, parseFlipCount),
          readCompleted(FLIPSTEP_KEY, parseFlipStep),
          readCompleted(FLIPSCORE_KEY, parseFlipScore),
          readCompleted(STILLUP_KEY, parseStillUp),
          readCompleted(FLATROW_KEY, parseFlatRow),
          readCompleted(CUTMOVES_KEY, parseCutMoves),
        ]
      : CLASSIFICATION_PATH_STEPS.map(() => false);
  const classNext = firstClassificationStep(classificationFinished);
  const classHref = classificationContinueHref(classificationFinished);
  const lineOpen = line !== null && (line.answers.length > 0 || line.choice !== null || line.completedAt != null);
  const regOpen =
    regression !== null &&
    (regression.answers.length > 0 || regression.choice !== null || regression.completedAt != null);
  const open = sitting !== null;
  const done = labFinished(sitting);
  const beginLabel =
    next === 0 && !lineOpen
      ? "Begin"
      : regressionDone && classNext < CLASSIFICATION_PATH_STEPS.length
        ? "Continue"
        : regressionDone
          ? "Review"
          : "Continue";

  function begin() {
    if (regressionDone && classNext < CLASSIFICATION_PATH_STEPS.length) {
      router.push(classHref);
      return;
    }
    router.push(nextHref);
  }

  function startOver() {
    sessionStorage.removeItem(STORAGE_KEY);
    router.push("/lab");
  }

  function resetLine() {
    sessionStorage.removeItem(LINE_KEY);
    router.push("/beginner");
  }

  function resetReg() {
    sessionStorage.removeItem(REG_KEY);
    router.push("/classical/regression");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link href="/review" className={`${quiet} !min-h-9 px-4 text-xs`}>
            Pilot log
          </Link>
          <button className={cta} type="button" onClick={begin}>
            {beginLabel}
          </button>
        </div>
      </header>

      <div className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-[1.05]">
            {done
              ? "Your result is still on this browser."
              : open
                ? "Your sitting is still here."
                : "Say the next value before the chart moves."}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">
            {open
              ? "No account. This browser kept the run. Continue it, or start again from the check."
              : "Fifteen minutes. No account. Start with a line. The chart on this page is the search that comes after it."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className={cta} type="button" onClick={begin}>
              {next === 0 && !lineOpen ? "Begin with a line" : beginLabel}
            </button>
            {open ? (
              <button className={quiet} type="button" onClick={startOver}>
                Start over
              </button>
            ) : (
              <button
                className={quiet}
                type="button"
                onClick={() =>
                  document.getElementById("sample-question")?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                See a question
              </button>
            )}
          </div>
        </div>
        <QuestionCard />
      </div>

      <ol className="mt-12 grid grid-cols-5 gap-2">
        {stations.map((name, index) => {
          const state = stationState(sitting, index);
          return (
            <li key={name} className="text-center">
              <span
                className={`mx-auto grid h-9 w-9 place-items-center rounded-full border-2 text-sm font-semibold ${
                  state === "done"
                    ? "border-copper bg-copper text-paper"
                    : state === "now"
                      ? "border-copper bg-plate text-copper shadow-[0_0_0_4px_rgba(198,241,53,0.2)]"
                      : "border-line bg-plate text-muted"
                }`}
              >
                {state === "done" ? "✓" : index + 1}
              </span>
              <span className={`mt-2 block text-[10px] leading-tight sm:text-xs ${state === "ahead" ? "text-muted" : "text-ink"}`}>
                {name[0]?.toUpperCase()}{name.slice(1)}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 max-w-lg text-sm leading-6 text-muted">
        {open
          ? `${clearedCount(sitting)} cleared so far. Understand, predict, find a rate, name the fault, then write the update.`
          : "Understand the step, predict the next one, find a rate, name the fault, then write the update yourself."}
      </p>
      <RecommendedPath next={next} allDone={regressionDone} />
      {regressionDone ? <ClassificationPath next={classNext} /> : null}
      <LineDoor next={next} line={line} onOpen={() => router.push("/beginner")} onReset={resetLine} />
      <LabDoor next={next} sitting={sitting} onOpen={() => router.push("/lab")} onReset={startOver} />
      <TrackDoor
        next={next}
        run={regression}
        onOpen={() => router.push(regOpen ? "/classical/regression" : "/classical")}
        onReset={resetReg}
      />
    </main>
  );
}

function RecommendedPath({ next, allDone }: { next: number; allDone: boolean }) {
  return (
    <section className="mt-10 rounded-2xl border border-line bg-plate p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">Recommended path</p>
      {allDone ? (
        <p className="mt-2 text-sm leading-6 text-muted">
          You cleared every step on this browser. Continue opens the{" "}
          <Link href={REGRESSION_PATH_REVIEW_HREF} className="font-medium text-ink underline-offset-2 hover:underline">
            local pilot log
          </Link>{" "}
          when you run Atlas from the repo.
        </p>
      ) : null}
      <ol className="mt-3 space-y-2 text-sm leading-6">
        {REGRESSION_PATH_STEPS.map((step, index) => (
          <li key={step.href} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-muted tabular-nums">{index + 1}.</span>
            <Link href={step.href} className="font-medium text-ink underline-offset-2 hover:underline">
              {index > next ? `Skip to ${step.label.toLowerCase()}` : step.label}
            </Link>
            {index < next ? <span className="text-muted">Done</span> : null}
            {index === next ? <span className="font-semibold text-copper">Next</span> : null}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm leading-6 text-muted">
        Skip links jump ahead. Each unit&apos;s result still offers the next sitting when you clear it in order.
      </p>
    </section>
  );
}

function ClassificationPath({ next }: { next: number }) {
  return (
    <section className="mt-6 rounded-2xl border border-line bg-plate p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">Classification chapters</p>
      <ol className="mt-3 space-y-2 text-sm leading-6">
        {CLASSIFICATION_PATH_STEPS.map((step, index) => (
          <li key={step.href} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-muted tabular-nums">{index + 1}.</span>
            <Link href={step.href} className="font-medium text-ink underline-offset-2 hover:underline">
              {index > next ? `Skip to ${step.label.toLowerCase()}` : step.label}
            </Link>
            {index < next ? <span className="text-muted">Done</span> : null}
            {index === next ? <span className="font-semibold text-copper">Next</span> : null}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm leading-6 text-muted">New chapters land here one at a time. Regression pilot metrics still stop at leak.</p>
    </section>
  );
}

function LabDoor({
  next,
  sitting,
  onOpen,
  onReset,
}: {
  next: number;
  sitting: Progress | null;
  onOpen: () => void;
  onReset: () => void;
}) {
  const open = sitting !== null;
  const done = labFinished(sitting);
  if (next <= 1 && !open) return null;
  return (
    <section className="mt-4 rounded-2xl border border-line bg-plate p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">Gradient descent</p>
      <p className="mt-2 max-w-lg text-sm leading-6 text-muted">
        {done
          ? "Your lab result is still on this browser."
          : open
            ? "Your lab sitting is still open."
            : "Fifteen minutes after the line: predict, experiment, debug, write the update."}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={cta} type="button" onClick={onOpen}>
          {open ? "Continue the lab" : next > 1 ? "Skip to the lab" : "Open the lab"}
        </button>
        {open ? (
          <button className={quiet} type="button" onClick={onReset}>
            Start over
          </button>
        ) : null}
      </div>
    </section>
  );
}

function TrackDoor({
  next,
  run,
  onOpen,
  onReset,
}: {
  next: number;
  run: RegRun | null;
  onOpen: () => void;
  onReset: () => void;
}) {
  const open = run !== null && (run.answers.length > 0 || run.choice !== null || run.completedAt != null);
  const done = run?.completedAt != null;
  return (
    <section className="mt-4 rounded-2xl border border-line bg-plate p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">Traditional ML</p>
      <h2 className="mt-2 text-2xl font-semibold leading-tight">
        {done ? "Your regression result is still on this browser." : open ? "Regression is still open." : "Implement the model."}
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
        {open && run
          ? `${regCleared(run)} of ${regressionStations.length} cleared. This unit is the line with a bias, the partial, and the step you write.`
          : "After the line and the search: bias, two inputs, residuals, learning rate, a mean baseline, a leaked column, feature scale, then the closed form."}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={cta} type="button" onClick={onOpen}>
          {open ? "Continue regression" : next > 2 ? "Skip to the track" : "Open the track"}
        </button>
        {open ? (
          <button className={quiet} type="button" onClick={onReset}>
            Start over
          </button>
        ) : null}
      </div>
    </section>
  );
}

function LineDoor({
  next,
  line,
  onOpen,
  onReset,
}: {
  next: number;
  line: LineRun | null;
  onOpen: () => void;
  onReset: () => void;
}) {
  const open = line !== null && (line.answers.length > 0 || line.choice !== null || line.completedAt != null);
  const done = line?.completedAt != null;
  return (
    <section className="mt-10 rounded-2xl border border-line bg-plate p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">Beginner</p>
      <h2 className="mt-2 text-2xl font-semibold leading-tight">
        {done ? "Your line result is still on this browser." : open ? "The line is still open." : "Fit a line."}
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
        {open
          ? `${line ? lineCleared(line) : 0} of ${lineQuestions.length} cleared. One weight, three points, then the reason to take a step.`
          : `${lineQuestions.length} questions before the gradient descent lab. One weight, three points, no bias, then why you stop trying weights one by one.`}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={cta} type="button" onClick={onOpen}>
          {open ? "Continue the line" : next > 0 ? "Skip to the line" : "Begin the line"}
        </button>
        {open ? (
          <button className={quiet} type="button" onClick={onReset}>
            Start over
          </button>
        ) : null}
      </div>
    </section>
  );
}

function QuestionCard() {
  const trace = runDescent({ k: 2, mu: 0, w0: 1 }, 0, 0);
  return (
    <div id="sample-question" className="rounded-2xl border border-line bg-plate p-4">
      <p className="text-xs font-semibold tracking-wide text-copper">A question from the lab</p>
      <p className="mt-3 text-sm leading-6">
        L(θ) = θ². Start at θ = 1. Learning rate 1.5. After four updates, what is θ?
      </p>
      <div className="mt-4">
        <LossChart bowl={{ k: 2, mu: 0, w0: 1 }} trace={trace} cursor={0} span={4} readout="position" />
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {["16, distance doubles", "81, distance triples", "1/16, distance halves", "−5, never turns"].map((label) => (
          <li key={label} className="rounded-xl border border-line px-3 py-2">
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function readReg(): RegRun | null {
  try {
    return parseReg(sessionStorage.getItem(REG_KEY));
  } catch {
    return null;
  }
}

function readLine(): LineRun | null {
  try {
    return parseLine(sessionStorage.getItem(LINE_KEY));
  } catch {
    return null;
  }
}

function labFinished(sitting: Progress | null): boolean {
  return sitting?.stage === "results" || sitting?.stage === "retention" || sitting?.completedAt != null;
}

function readCompleted(key: string, parse: (raw: string | null) => { completedAt: number | null } | null): boolean {
  try {
    return parse(sessionStorage.getItem(key))?.completedAt != null;
  } catch {
    return false;
  }
}

function readSitting(): Progress | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Progress;
    if (!parsed.sessionId || !parsed.stage || parsed.stage === "intro") return null;
    return parsed;
  } catch {
    return null;
  }
}

function stationState(sitting: Progress | null, index: number): "done" | "now" | "ahead" {
  if (!sitting) return "ahead";
  if (sitting.stage === "results" || sitting.stage === "retention" || sitting.stage === "post") return "done";
  const at = stations.indexOf(sitting.stage as (typeof stations)[number]);
  if (at < 0) return "ahead";
  if (index < at) return "done";
  if (index === at) return "now";
  return "ahead";
}
