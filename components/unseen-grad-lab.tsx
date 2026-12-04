"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import { taughtGrad, taughtPartial } from "@/lib/log-step";
import {
  UNSEENGRAD_KEY,
  WORKED_GRAD_WEIGHT,
  freshUnseenGrad,
  parseUnseenGrad,
  taughtUnseenGrad,
  unseenGradCleared,
  unseenGradMisses,
  unseenGradQuestions,
  unseenGradReply,
  unseenGradStations,
  type UnseenGradRun,
} from "@/lib/unseen-grad";
import { unseenPoints } from "@/lib/unseen-threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function UnseenGradLab() {
  const [run, setRun] = useState<UnseenGradRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(UNSEENGRAD_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.unseengrad.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "unseengrad_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = unseenGradQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "unseengrad_answer", {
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
      completedAt: answers.length === unseenGradQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshUnseenGrad();
    sessionStorage.setItem(UNSEENGRAD_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 13
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${unseenGradStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {unseenGradCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? unseenGradStations.length : run.answers.length} />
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
              name={`unseengrad-${run.answers.length}`}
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
                {run.answers.length + 1 === unseenGradQuestions.length ? "See the result" : "Next"}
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
  const mid = unseenPoints[1]!;
  const left = unseenPoints[0]!;
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        (3, 1): ∂L/∂w uses (x − 3) = 0 → partial {taughtPartial(mid, WORKED_GRAD_WEIGHT)}.
      </p>
    );
  }
  if (index === 1) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        (2, 0): ∂L/∂w = {taughtPartial(left, WORKED_GRAD_WEIGHT)} at w = {WORKED_GRAD_WEIGHT}.
      </p>
    );
  }
  if (index === 2) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Unseen sum: {taughtUnseenGrad()}. Training sum at same w: {taughtGrad(WORKED_GRAD_WEIGHT)}.
      </p>
    );
  }
  if (index === 3) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Both totals are negative, so descent on either alone would raise w. Training’s pull is larger.
      </p>
    );
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      High loss at (3, 1) with zero ∂L/∂w — the cutoff row is a blind spot for this one-parameter model.
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels: Record<string, string> = {
    row3: "Row 3",
    row2: "Row 2",
    sum: "Sum",
    pull: "Pull",
    zero: "Flat",
  };
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {unseenGradStations.map((name, station) => {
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

function Result({ run, onAgain }: { run: UnseenGradRun; onAgain: () => void }) {
  const misses = unseenGradMisses(run);
  const text = unseenGradReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {unseenGradCleared(run)} of {unseenGradStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "The expensive (3, 1) row sends zero gradient. Training-only steps can shrink loss elsewhere while the cutoff row stays stuck at p = 0.5."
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
          <Link href="/classical/log-second" className={primary}>
            Second log loss step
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

function loadRun(): UnseenGradRun {
  if (typeof sessionStorage === "undefined") return freshUnseenGrad();
  return parseUnseenGrad(sessionStorage.getItem(UNSEENGRAD_KEY)) ?? freshUnseenGrad();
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