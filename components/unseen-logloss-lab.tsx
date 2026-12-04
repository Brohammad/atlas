"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import { sumTrainingLogLossAfterStep, WORKED_WEIGHT_AFTER } from "@/lib/log-after";
import {
  UNSEENLOGLOSS_KEY,
  freshUnseenLogLoss,
  parseUnseenLogLoss,
  pointLogLossUnseen,
  rowSummaryUnseen,
  sumUnseenLogLoss,
  taughtProbabilityUnseen,
  unseenLogLossCleared,
  unseenLogLossMisses,
  unseenLogLossQuestions,
  unseenLogLossReply,
  unseenLogLossStations,
  unseenPoints,
  type UnseenLogLossRun,
} from "@/lib/unseen-logloss";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function UnseenLogLossLab() {
  const [run, setRun] = useState<UnseenLogLossRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(UNSEENLOGLOSS_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.unseenlogloss.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "unseenlogloss_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = unseenLogLossQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "unseenlogloss_answer", {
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
      completedAt: answers.length === unseenLogLossQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshUnseenLogLoss();
    sessionStorage.setItem(UNSEENLOGLOSS_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 12
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${unseenLogLossStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {unseenLogLossCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? unseenLogLossStations.length : run.answers.length} />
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
              name={`unseenlogloss-${run.answers.length}`}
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
                {run.answers.length + 1 === unseenLogLossQuestions.length ? "See the result" : "Next"}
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
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        (3, 1): x − 3 = 0 → σ(0) = {taughtProbabilityUnseen(3)} at any w &gt; 0.
      </p>
    );
  }
  if (index === 1) {
    return <p className="mt-4 text-sm leading-6 text-muted">{rowSummaryUnseen(mid)} on the unseen table.</p>;
  }
  if (index === 2) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Unseen rows: {unseenPoints.map((p) => rowSummaryUnseen(p)).join(" · ")}
      </p>
    );
  }
  if (index === 3) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Training at w = {WORKED_WEIGHT_AFTER}: {sumTrainingLogLossAfterStep()}. Unseen: {sumUnseenLogLoss()}.
      </p>
    );
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      At x = 3 the logit is w(0); steepening w does not fix uncertain p. (2, 0) loss here:{" "}
      {pointLogLossUnseen(unseenPoints[0]!)}.
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels: Record<string, string> = {
    p3: "p at 3",
    row3: "Row 3",
    sum: "Sum",
    compare: "Tables",
    mid: "Mid",
  };
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {unseenLogLossStations.map((name, station) => {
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

function Result({ run, onAgain }: { run: UnseenLogLossRun; onAgain: () => void }) {
  const misses = unseenLogLossMisses(run);
  const text = unseenLogLossReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {unseenLogLossCleared(run)} of {unseenLogLossStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "Same w that lowered training loss to 0.78 still totals 1.03 on chapter 5’s unseen rows. Check both tables before you trust a fit."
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
          <Link href="/classical/unseen-grad" className={primary}>
            Unseen gradient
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

function loadRun(): UnseenLogLossRun {
  if (typeof sessionStorage === "undefined") return freshUnseenLogLoss();
  return parseUnseenLogLoss(sessionStorage.getItem(UNSEENLOGLOSS_KEY)) ?? freshUnseenLogLoss();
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