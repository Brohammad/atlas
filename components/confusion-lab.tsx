"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import {
  CONFUSION_KEY,
  confusionCounts,
  confusionCleared,
  confusionMisses,
  confusionQuestions,
  confusionReply,
  confusionStations,
  freshConfusion,
  holdoutConfusion,
  parseConfusion,
  type ConfusionRun,
} from "@/lib/confusion";
import { holdoutPoint, WORKED_THRESHOLD } from "@/lib/threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function ConfusionLab() {
  const [run, setRun] = useState<ConfusionRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(CONFUSION_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.confusion.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "confusion_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = confusionQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "confusion_answer", {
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
      completedAt: answers.length === confusionQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshConfusion();
    sessionStorage.setItem(CONFUSION_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 2
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${confusionStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {confusionCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? confusionStations.length : run.answers.length} />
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
              name={`confusion-${run.answers.length}`}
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
                {run.answers.length + 1 === confusionQuestions.length ? "See the result" : "Next"}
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
  if (index <= 1) {
    const c = confusionCounts(WORKED_THRESHOLD);
    return (
      <div className="mt-4 overflow-hidden rounded-2xl border border-line text-sm">
        <table className="w-full border-collapse">
          <thead className="bg-plate text-muted">
            <tr>
              <th className="px-3 py-2 text-left font-normal"> </th>
              <th className="px-3 py-2 text-left font-normal">Pred 0</th>
              <th className="px-3 py-2 text-left font-normal">Pred 1</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line">
              <td className="bg-plate px-3 py-2">Label 0</td>
              <td className="px-3 py-2">TN {c.tn}</td>
              <td className="px-3 py-2">FP {c.fp}</td>
            </tr>
            <tr className="border-t border-line">
              <td className="bg-plate px-3 py-2">Label 1</td>
              <td className="px-3 py-2">FN {c.fn}</td>
              <td className="px-3 py-2">TP {c.tp}</td>
            </tr>
          </tbody>
        </table>
        <p className="bg-plate px-3 py-2 text-xs text-muted">Training only · T = {WORKED_THRESHOLD}</p>
      </div>
    );
  }
  if (index === 2) {
    const c = confusionCounts(2);
    return <p className="mt-4 text-sm leading-6 text-muted">At T = 2: FP = {c.fp}, TP = {c.tp}, TN = {c.tn}, FN = {c.fn}</p>;
  }
  if (index === 3) {
    const c = confusionCounts(5);
    return <p className="mt-4 text-sm leading-6 text-muted">At T = 5: FN = {c.fn}, TP = {c.tp}, TN = {c.tn}, FP = {c.fp}</p>;
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      Holdout (x = {holdoutPoint.x}, label = {holdoutPoint.label}) at T = {WORKED_THRESHOLD} → {holdoutConfusion(WORKED_THRESHOLD)}
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels: Record<string, string> = {
    tp: "TP",
    tn: "TN",
    fp: "FP",
    fn: "FN",
    holdout: "Holdout",
  };
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {confusionStations.map((name, station) => {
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
              {labels[name] ?? name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Result({ run, onAgain }: { run: ConfusionRun; onAgain: () => void }) {
  const misses = confusionMisses(run);
  const text = confusionReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {confusionCleared(run)} of {confusionStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "The four counts name every kind of mistake a threshold can make."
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
          <Link href="/classical/accuracy" className={primary}>
            Accuracy vs cost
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

function loadRun(): ConfusionRun {
  if (typeof sessionStorage === "undefined") return freshConfusion();
  return parseConfusion(sessionStorage.getItem(CONFUSION_KEY)) ?? freshConfusion();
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