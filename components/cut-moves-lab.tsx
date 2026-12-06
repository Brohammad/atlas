"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import { cutoffAt, sumTrainingAt } from "@/lib/flip-score";
import { FLAT_B, trainingRowsAt } from "@/lib/flat-row";
import { WORKED_LOG_LR } from "@/lib/log-step";
import {
  CUTMOVES_KEY,
  MOVE_B,
  cutMovesCleared,
  cutMovesMisses,
  cutMovesQuestions,
  cutMovesReply,
  cutMovesStations,
  cutoffAtMove,
  cutoffProbabilityAt,
  freshCutMoves,
  parseCutMoves,
  taughtMoveGrad,
  trainingAtMove,
  type CutMovesRun,
} from "@/lib/cut-moves";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function CutMovesLab() {
  const [run, setRun] = useState<CutMovesRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(CUTMOVES_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.cutmoves.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "cutmoves_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = cutMovesQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "cutmoves_answer", {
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
      completedAt: answers.length === cutMovesQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshCutMoves();
    sessionStorage.setItem(CUTMOVES_KEY, JSON.stringify(nextRun));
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
            Classification · Chapter 30
          </p>
          <p className="rounded-full bg-plate px-3 py-1 text-xs font-semibold tracking-wide text-ink">
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${cutMovesStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {cutMovesCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? cutMovesStations.length : run.answers.length} />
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
              name={`cutmoves-${run.answers.length}`}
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
                {run.answers.length + 1 === cutMovesQuestions.length ? "See the result" : "Next"}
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
  if (index === 0) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        At b = {FLAT_B.toFixed(2)} the three-copy total is {taughtMoveGrad().toFixed(2)}. At b = 0.97 it was −0.30.
      </p>
    );
  }
  if (index === 1) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        b ← {FLAT_B.toFixed(2)} − {WORKED_LOG_LR} × ({taughtMoveGrad().toFixed(2)}) → {MOVE_B.toFixed(2)}.
      </p>
    );
  }
  if (index === 2) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        p is {cutoffProbabilityAt(MOVE_B).toFixed(2)} and the loss is {cutoffAtMove().toFixed(2)}. At b = 1.00, p was{" "}
        {cutoffProbabilityAt(FLAT_B).toFixed(2)} and the loss was {cutoffAt(FLAT_B).toFixed(2)}.
      </p>
    );
  }
  if (index === 3) {
    return (
      <p className="mt-4 text-sm leading-6 text-muted">
        Training at b = {MOVE_B.toFixed(2)}: {trainingRowsAt(MOVE_B).join(" + ")} = {trainingAtMove().toFixed(2)}. At b = 1.00 it was{" "}
        {sumTrainingAt(FLAT_B).toFixed(2)}.
      </p>
    );
  }
  return <p className="mt-4 text-sm leading-6 text-muted">The cutoff hundredths move here. Training pays from 1.04 to 1.06.</p>;
}

function Track({ index }: { index: number }) {
  const labels = ["Grad", "New b", "Cutoff", "Train", "Visible"];
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {cutMovesStations.map((name, station) => {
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

function Result({ run, onAgain }: { run: CutMovesRun; onAgain: () => void }) {
  const misses = cutMovesMisses(run);
  const text = cutMovesReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {cutMovesCleared(run)} of {cutMovesStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "b rises to 1.03. The cutoff loss falls 0.31 to 0.30. Training loss rises 1.04 to 1.06."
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
        <Link href="/classical" className={primary}>
          Back to the track
        </Link>
        <button className={ghost} type="button" onClick={onAgain}>
          Start over
        </button>
      </div>
    </section>
  );
}

function loadRun(): CutMovesRun {
  if (typeof sessionStorage === "undefined") return freshCutMoves();
  return parseCutMoves(sessionStorage.getItem(CUTMOVES_KEY)) ?? freshCutMoves();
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