"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import {
  BIASAFTER_KEY,
  WORKED_BIAS_AFTER,
  biasAfterCleared,
  biasAfterMisses,
  biasAfterQuestions,
  biasAfterReply,
  biasAfterStations,
  freshBiasAfter,
  parseBiasAfter,
  sumTrainingLossAtBias,
  trainingBiasDrop,
  type BiasAfterRun,
} from "@/lib/bias-after";
import { taughtRowLossBias } from "@/lib/log-bias";
import { trainPoints } from "@/lib/threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function BiasAfterLab() {
  const [run, setRun] = useState<BiasAfterRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(BIASAFTER_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.biasafter.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "biasafter_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = biasAfterQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "biasafter_answer", {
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
      completedAt: answers.length === biasAfterQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshBiasAfter();
    sessionStorage.setItem(BIASAFTER_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 18
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${biasAfterStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {biasAfterCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? biasAfterStations.length : run.answers.length} />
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
              name={`biasafter-${run.answers.length}`}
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
                {run.answers.length + 1 === biasAfterQuestions.length ? "See the result" : "Next"}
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
  const before = trainPoints.map((point) => taughtRowLossBias(point.label, point.x, 1, 1)).join(" + ");
  const after = trainPoints
    .map((point) => taughtRowLossBias(point.label, point.x, 1, WORKED_BIAS_AFTER))
    .join(" + ");
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        At b = 1: {before} = {sumTrainingLossAtBias(1)}.
      </p>
    );
  }
  if (index === 1) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        At b = {WORKED_BIAS_AFTER}: {after} = {sumTrainingLossAtBias(WORKED_BIAS_AFTER)}.
      </p>
    );
  }
  if (index === 2) {
    return <p className="mt-4 text-sm leading-6 text-muted">Training drop ≈ {trainingBiasDrop()}.</p>;
  }
  if (index === 3) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Unseen (3, 1) loss at b = {WORKED_BIAS_AFTER} is {taughtRowLossBias(1, 3, 1, WORKED_BIAS_AFTER)} (was 0.31).
      </p>
    );
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      Lower b lowers p everywhere. A y = 1 row at the old cutoff pays for that.
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels = ["Before", "After", "Drop", "Holdout", "Why"];
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {biasAfterStations.map((name, station) => {
        const state = station < index ? "done" : station === index ? "now" : "ahead";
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
              {labels[station]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Result({ run, onAgain }: { run: BiasAfterRun; onAgain: () => void }) {
  const misses = biasAfterMisses(run);
  const text = biasAfterReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {biasAfterCleared(run)} of {biasAfterStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "Training loss fell by 0.02. The cutoff row rose from 0.31 to 0.33. A step fit on one table can tax a point that table never saw."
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
        {misses.length === 0 ? (
          <Link href="/classical/joint-step" className={primary}>
            One joint step
          </Link>
        ) : null}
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

function loadRun(): BiasAfterRun {
  if (typeof sessionStorage === "undefined") return freshBiasAfter();
  return parseBiasAfter(sessionStorage.getItem(BIASAFTER_KEY)) ?? freshBiasAfter();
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