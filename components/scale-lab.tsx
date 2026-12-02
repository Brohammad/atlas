"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Choices, Verdict } from "@/components/choices";
import { sendEvent } from "@/lib/browser-log";
import {
  SCALE_KEY,
  SCALE_RATE,
  formatMeasure,
  freshScale,
  parseScale,
  partialScale,
  predictScale,
  rawPoints,
  scaleCleared,
  scaleLoss,
  scaleMisses,
  scaleQuestions,
  scaleReply,
  scaleStations,
  scaleStep,
  scaledPoints,
  type ScaleRun,
} from "@/lib/scale";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold disabled:opacity-40";
const primary = `${button} bg-copper text-paper`;
const ghost = `${button} border border-line bg-plate text-ink`;

export function ScaleLab() {
  const [run, setRun] = useState<ScaleRun>(loadRun);

  useEffect(() => {
    sessionStorage.setItem(SCALE_KEY, JSON.stringify(run));
  }, [run]);

  useEffect(() => {
    const key = `atlas.scale.started.${run.sessionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    sendEvent(run.sessionId, "scale_started");
  }, [run.sessionId]);

  const done = run.completedAt != null;
  const question = scaleQuestions[run.answers.length];

  function commit() {
    if (!run.choice || run.revealed || !question) return;
    sendEvent(run.sessionId, "scale_answer", {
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
      completedAt: answers.length === scaleQuestions.length ? Date.now() : null,
    });
  }

  function again() {
    const nextRun = freshScale();
    sessionStorage.setItem(SCALE_KEY, JSON.stringify(nextRun));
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
            {done ? "Unit complete" : `Station ${run.answers.length + 1} of ${scaleStations.length}`}
          </p>
          <p className="rounded-full bg-copper px-3 py-1 text-xs font-semibold tracking-wide text-paper">
            {scaleCleared(run)} cleared
          </p>
        </div>
      </header>
      <Track index={done ? scaleStations.length : run.answers.length} />
      {done ? (
        <Result run={run} onAgain={again} />
      ) : question ? (
        <section className="mt-8">
          {question.setup && <p className="text-sm leading-6 text-muted">{question.setup}</p>}
          <Board index={run.answers.length} />
          <div className="mt-6">
            <Choices
              name={`scale-${run.answers.length}`}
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
                {run.answers.length + 1 === scaleQuestions.length ? "See the result" : "Next"}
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
  const partialW1 = partialScale("x1", 0, 0);
  const partialW2 = partialScale("x2", 0, 0);
  const steppedW1 = scaleStep(0, partialW1);
  const steppedW2 = scaleStep(0, partialW2);
  if (index === 0) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        {rawPoints.map((point) => (
          <li key={point.x1} className="bg-plate px-3 py-2 leading-6">
            (x1 {point.x1}, x2 {point.x2}, y {point.y})
          </li>
        ))}
        <li className="bg-plate px-3 py-2 font-medium leading-6">
          ∂L/∂w1 = {formatMeasure(partialW1)} · ∂L/∂w2 = {formatMeasure(partialW2)}
        </li>
      </ul>
    );
  }
  if (index === 1) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        <li className="bg-plate px-3 py-2 leading-6">rate {formatMeasure(SCALE_RATE)}</li>
        <li className="bg-plate px-3 py-2 leading-6">∂L/∂w1 = {formatMeasure(partialW1)}</li>
        <li className="bg-plate px-3 py-2 leading-6">∂L/∂w2 = {formatMeasure(partialW2)}</li>
      </ul>
    );
  }
  if (index === 2) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        {rawPoints.map((point) => (
          <li key={point.x1} className="bg-plate px-3 py-2 leading-6">
            ŷ = {formatMeasure(predictScale(steppedW1, steppedW2, point))} · y = {point.y} · (ŷ − y)² ={" "}
            {formatMeasure((predictScale(steppedW1, steppedW2, point) - point.y) ** 2)}
          </li>
        ))}
        <li className="bg-plate px-3 py-2 font-medium leading-6">
          origin {formatMeasure(scaleLoss(0, 0))} · after the step {formatMeasure(scaleLoss(steppedW1, steppedW2))}
        </li>
      </ul>
    );
  }
  const scaled = scaledPoints();
  const scaledPartial = partialScale("x1", 0, 0, scaled);
  if (index === 3) {
    return (
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
        <li className="bg-plate px-3 py-2 leading-6">raw x1 is 1 and 2</li>
        <li className="bg-plate px-3 py-2 leading-6">raw x2 is 10 and 20</li>
        <li className="bg-plate px-3 py-2 leading-6">
          one step moves w1 by {formatMeasure(steppedW1)} and w2 by {formatMeasure(steppedW2)}
        </li>
      </ul>
    );
  }
  return (
    <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line text-sm">
      {scaled.map((point) => (
        <li key={`${point.x1}-${point.x2}`} className="bg-plate px-3 py-2 leading-6">
          (x1 {point.x1}, x2 {point.x2}, y {point.y})
        </li>
      ))}
      <li className="bg-plate px-3 py-2 leading-6">
        both partials at the origin are {formatMeasure(scaledPartial)} · rate {formatMeasure(SCALE_RATE)}
      </li>
    </ul>
  );
}

function Track({ index }: { index: number }) {
  return (
    <ol className="mt-5 grid grid-cols-5 gap-2">
      {scaleStations.map((name, station) => {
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
              {name[0]?.toUpperCase()}
              {name.slice(1)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Result({ run, onAgain }: { run: ScaleRun; onAgain: () => void }) {
  const misses = scaleMisses(run);
  const text = scaleReply(run);
  const [copied, setCopied] = useState(false);
  return (
    <section className="mt-8">
      <h1 className="font-serif text-3xl leading-tight">
        {scaleCleared(run)} of {scaleStations.length} cleared
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        {misses.length === 0
          ? "A rate that is fine for a small column can throw the large column past its weight. Next: the normal equations, once, as a check on the step."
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
        <Link href="/classical/closed" className={misses.length === 0 ? primary : ghost}>
          Closed form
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

function loadRun(): ScaleRun {
  if (typeof sessionStorage === "undefined") return freshScale();
  return parseScale(sessionStorage.getItem(SCALE_KEY)) ?? freshScale();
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
