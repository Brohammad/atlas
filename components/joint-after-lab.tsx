"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import { sumTrainingLossAtBias } from "@/lib/bias-after";
import {
  JOINTAFTER_KEY,
  WORKED_JOINT_B,
  WORKED_JOINT_W,
  cutoffLossJoint,
  freshJointAfter,
  jointAfterCleared,
  jointAfterMisses,
  jointAfterQuestions,
  jointAfterReply,
  jointAfterStations,
  parseJointAfter,
  sumTaughtLoss,
  trainingLossJoint,
  unseenLossJoint,
  type JointAfterRun,
} from "@/lib/joint-after";
import { taughtRowLossBias } from "@/lib/log-bias";
import { trainPoints } from "@/lib/threshold";
import { unseenPoints } from "@/lib/unseen-threshold";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function JointAfterLab() {
  const [run, setRun] = useState<JointAfterRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(JOINTAFTER_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.jointafter.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "jointafter_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = jointAfterQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "jointafter_answer", {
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
      completedAt: answers.length === jointAfterQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshJointAfter();
    sessionStorage.setItem(JOINTAFTER_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 20
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${jointAfterStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {jointAfterCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? jointAfterStations.length : run.answers.length} />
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
              name={`jointafter-${run.answers.length}`}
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
                {run.answers.length + 1 === jointAfterQuestions.length ? "See the result" : "Next"}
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
    .map((point) => taughtRowLossBias(point.label, point.x, WORKED_JOINT_W, WORKED_JOINT_B))
    .join(" + ");
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Training at w = {WORKED_JOINT_W}, b = {WORKED_JOINT_B}: {rows} = {trainingLossJoint()}.
      </p>
    );
  }
  if (index === 1) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Bias-only training sum was {sumTrainingLossAtBias(WORKED_JOINT_B)}. Joint sum is {trainingLossJoint()}.
      </p>
    );
  }
  if (index === 2) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        (3, 1) loss is {cutoffLossJoint()}. The logit there is b = {WORKED_JOINT_B}, not w.
      </p>
    );
  }
  if (index === 3) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Unseen rows sum to {unseenLossJoint()}. Start was {sumTaughtLoss(unseenPoints, 1, 1)}.
      </p>
    );
  }
  return (
    <p className="mt-4 text-sm leading-6 text-muted">
      Chapter 18 used the same b, so the cutoff loss matches. w only moves rows with x ≠ 3.
    </p>
  );
}

function Track({ index }: { index: number }) {
  const labels = ["Train", "Compare", "Cutoff", "Unseen", "Why"];
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {jointAfterStations.map((name, station) => {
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

function Result({ run, onAgain }: { run: JointAfterRun; onAgain: () => void }) {
  const misses = jointAfterMisses(run);
  const text = jointAfterReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {jointAfterCleared(run)} of {jointAfterStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "Moving w with b drops training loss from 1.16 to 1.00. The cutoff row stays at 0.33, because that logit is only b."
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
          <Link href="/classical/joint-again" className={primary}>
            Second joint step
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

function loadRun(): JointAfterRun {
  if (typeof sessionStorage === "undefined") return freshJointAfter();
  return parseJointAfter(sessionStorage.getItem(JOINTAFTER_KEY)) ?? freshJointAfter();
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