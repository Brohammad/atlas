"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import {
  THRESHOLD_KEY,
  WORKED_THRESHOLD,
  freshThreshold,
  holdoutPoint,
  parseThreshold,
  predictThreshold,
  thresholdCleared,
  thresholdMisses,
  thresholdQuestions,
  thresholdReply,
  thresholdStations,
  trainingMistakes,
  trainPoints,
  type ThresholdRun,
} from "@/lib/threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function ThresholdLab() {
  const [run, setRun] = useState<ThresholdRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(THRESHOLD_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.threshold.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "threshold_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = thresholdQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "threshold_answer", {
      index: run.answers.length,
      choice: run.choice,
      correct: run.choice === question.answer,
    });
    setRun({ ...run, revealed: true });
  }

  function next() {
    if (!run.choice || !run.revealed) return;
    const answers = [...run.answers, run.choice];
    setRun({
      ...run,
      answers,
      choice: null,
      revealed: false,
      completedAt: answers.length === thresholdQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshThreshold();
    sessionStorage.setItem(THRESHOLD_KEY, JSON.stringify(nextRun));
    setRun(nextRun);
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/classical" className="text-xs font-semibold tracking-[0.22em] text-copper">
          ATLAS
        </Link>
        <div className="flex flex-wrap gap-2">
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            Classification · Chapter 1
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${thresholdStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {thresholdCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? thresholdStations.length : run.answers.length} />
      {done ? (
        <Result run={run} onAgain={again} />
      ) : question ? (
        <section className="mt-8">
          {question.setup && <p className="text-sm leading-6 text-muted">{question.setup}</p>}
          <Board index={run.answers.length} />
          <h1 className="mt-6 font-serif text-3xl leading-tight">
            {question.label ? question.label : `Station ${run.answers.length + 1}`}
          </h1>
          <p className="mt-3 text-sm leading-6">{question.prompt}</p>
          <div className="mt-6">
            <Choices
              name={`threshold-${run.answers.length}`}
              question={question}
              value={run.choice}
              onChange={(choice) => setRun({ ...run, choice })}
              revealed={run.revealed}
            />
          </div>
          {run.revealed && (
            <div className="mt-4">
              <Verdict right={run.choice === question.answer} idea={question.idea} />
            </div>
          )}
          <div className="mt-8">
            {run.revealed ? (
              <button className={primary} type="button" onClick={next}>
                {run.answers.length + 1 === thresholdQuestions.length ? "See the result" : "Next"}
              </button>
            ) : (
              <button className={primary} type="button" disabled={!run.choice} onClick={commit}>
                Commit
              </button>
            )}
          </div>
        </section>
      ) : null}
    </main>
  );
}

function Board({ index }: { index: number }) {
  if (index <= 2) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        {trainPoints.map((point) => (
          <li key={point.x} className="bg-plate px-3 py-2 leading-6">
            (x = {point.x}, label = {point.label}) · T = {WORKED_THRESHOLD} → predict {predictThreshold(point.x)}
          </li>
        ))}
        {index >= 1 ? (
          <li className="bg-plate px-3 py-2 font-medium leading-6">
            mistakes at T = {WORKED_THRESHOLD}: {trainingMistakes(WORKED_THRESHOLD)}
          </li>
        ) : null}
        {index === 2 ? (
          <li className="bg-plate px-3 py-2 font-medium leading-6">
            at T = 2, (2, 0) predicts {predictThreshold(2, 2)}
          </li>
        ) : null}
      </ul>
    );
  }
  if (index === 3) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        <li className="bg-plate px-3 py-2 leading-6">mistakes at T = 5: {trainingMistakes(5)}</li>
      </ul>
    );
  }
  return (
    <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
      <li className="bg-plate px-3 py-2 leading-6">
        holdout (x = {holdoutPoint.x}, label = {holdoutPoint.label}) · predict{" "}
        {predictThreshold(holdoutPoint.x, WORKED_THRESHOLD)}
      </li>
    </ul>
  );
}

function Track({ index }: { index: number }) {
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {thresholdStations.map((name, station) => {
        const state = station < index ? "done" : station === index ? "now" : "ahead";
        const label =
          name === "predict" ? "Predict" : name === "zero" ? "Zero" : name === "holdout" ? "Holdout" : name[0]?.toUpperCase() + name.slice(1);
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
              {state === "done" ? "✓" : station + 1}
            </span>
            <span className={`mt-2 block text-[10px] leading-tight sm:text-xs ${state === "ahead" ? "text-muted" : "text-ink"}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Result({ run, onAgain }: { run: ThresholdRun; onAgain: () => void }) {
  const misses = thresholdMisses(run);
  const text = thresholdReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {thresholdCleared(run)} of {thresholdStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "A threshold turns a score into a class. Lowering or raising it trades false positives against false negatives. Next: name those cells in a confusion matrix."
          : `Still open: ${misses.join(", ")}.`}
      </p>
      <section className="mt-6 rounded-2xl border border-line bg-plate p-4">
        <h2 className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">For the reply</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{text}</p>
        <button className={`${ghost} mt-4`} type="button" onClick={() => void copyText(text).then(setCopied)}>
          {copied ? "Copied" : "Copy"}
        </button>
      </section>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={misses.length === 0 ? "/classical/confusion" : "/classical"} className={misses.length === 0 ? primary : ghost}>
          Confusion matrix
        </Link>
        <Link href="/classical" className={misses.length === 0 ? ghost : primary}>
          Back to the track
        </Link>
        <button className={ghost} type="button" onClick={onAgain}>
          Start over
        </button>
      </div>
    </section>
  );
}

function loadRun(): ThresholdRun {
  if (typeof sessionStorage === "undefined") return freshThreshold();
  return parseThreshold(sessionStorage.getItem(THRESHOLD_KEY)) ?? freshThreshold();
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}