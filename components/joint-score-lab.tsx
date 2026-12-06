"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import { trainingLossJoint } from "@/lib/joint-after";
import {
  JOINTSCORE_KEY,
  SCORED_B,
  SCORED_W,
  cutoffLossAgain,
  freshJointScore,
  jointScoreCleared,
  jointScoreMisses,
  jointScoreQuestions,
  jointScoreReply,
  jointScoreStations,
  parseJointScore,
  trainingDropAgain,
  trainingLossAgain,
  type JointScoreRun,
} from "@/lib/joint-score";
import { taughtRowLossBias } from "@/lib/log-bias";
import { trainPoints } from "@/lib/threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function JointScoreLab() {
  const [run, setRun] = useState<JointScoreRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(JOINTSCORE_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.jointscore.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "jointscore_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = jointScoreQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "jointscore_answer", {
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
      completedAt: answers.length === jointScoreQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshJointScore();
    sessionStorage.setItem(JOINTSCORE_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 22
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${jointScoreStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {jointScoreCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? jointScoreStations.length : run.answers.length} />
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
              name={`jointscore-${run.answers.length}`}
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
                {run.answers.length + 1 === jointScoreQuestions.length ? "See the result" : "Next"}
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
  const rows = trainPoints
    .map((point) => taughtRowLossBias(point.label, point.x, SCORED_W, SCORED_B))
    .join(" + ");
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Training at w = {SCORED_W}, b = {SCORED_B}: {rows} = {trainingLossAgain()}.
      </p>
    );
  }
  if (index === 1) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Chapter 20 total was {trainingLossJoint()}. Drop ≈ {trainingDropAgain()}.
      </p>
    );
  }
  if (index === 2) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        (3, 1) loss is {cutoffLossAgain()}. At b = 0.94 it was 0.33.
      </p>
    );
  }
  if (index === 3) {
    return <p className="mt-4 text-sm leading-6 text-muted">Higher loss on a y = 1 row means that row got worse.</p>;
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      b fell to {SCORED_B}. At x = 3 the logit is b, so p fell with it.
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels = ["Train", "Drop", "Cutoff", "Versus", "Why"];
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {jointScoreStations.map((name, station) => {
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

function Result({ run, onAgain }: { run: JointScoreRun; onAgain: () => void }) {
  const misses = jointScoreMisses(run);
  const text = jointScoreReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {jointScoreCleared(run)} of {jointScoreStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "Training fell again, 1.00 to 0.87. The cutoff row rose, 0.33 to 0.34, because b fell and that logit is only b."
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
          <Link href="/classical/with-row" className={primary}>
            Count the cutoff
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

function loadRun(): JointScoreRun {
  if (typeof sessionStorage === "undefined") return freshJointScore();
  return parseJointScore(sessionStorage.getItem(JOINTSCORE_KEY)) ?? freshJointScore();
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