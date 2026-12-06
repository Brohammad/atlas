"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  REG_KEY,
  classicalModules,
  parseReg,
  regCleared,
  regressionStations,
  type RegRun,
} from "@/lib/classical";
import { BASELINE_KEY, baselineCleared, baselineStations, parseBaseline, type BaselineRun } from "@/lib/baseline";
import { CLOSED_KEY, closedCleared, closedStations, parseClosed, type ClosedRun } from "@/lib/closed";
import { LEAK_KEY, leakCleared, leakStations, parseLeak, type LeakRun } from "@/lib/leak";
import { SCALE_KEY, parseScale, scaleCleared, scaleStations, type ScaleRun } from "@/lib/scale";
import { RATE_KEY, parseRate, rateCleared, rateStations, type RateRun } from "@/lib/rate";
import { RESID_KEY, parseResid, residCleared, residStations, type ResidRun } from "@/lib/resid";
import { TWO_KEY, parseTwo, twoCleared, twoStations, type TwoRun } from "@/lib/two";
import {
  ACCURACY_KEY,
  accuracyCleared,
  accuracyStations,
  parseAccuracy,
  type AccuracyRun,
} from "@/lib/accuracy";
import {
  CONFUSION_KEY,
  confusionCleared,
  confusionStations,
  parseConfusion,
  type ConfusionRun,
} from "@/lib/confusion";
import {
  PRECISION_KEY,
  parsePrecision,
  precisionCleared,
  precisionStations,
  type PrecisionRun,
} from "@/lib/precision";
import { F1_KEY, f1Cleared, f1Stations, parseF1, type F1Run } from "@/lib/f1";
import {
  LOGLOSS_KEY,
  logLossCleared,
  logLossStations,
  parseLogLoss,
  type LogLossRun,
} from "@/lib/log-loss";
import {
  LOGAFTER_KEY,
  logAfterCleared,
  logAfterStations,
  parseLogAfter,
  type LogAfterRun,
} from "@/lib/log-after";
import {
  LOGSTEP_KEY,
  logStepCleared,
  logStepStations,
  parseLogStep,
  type LogStepRun,
} from "@/lib/log-step";
import {
  TRAINLOGLOSS_KEY,
  parseTrainLogLoss,
  trainLogLossCleared,
  trainLogLossStations,
  type TrainLogLossRun,
} from "@/lib/train-logloss";
import { SIGMOID_KEY, parseSigmoid, sigmoidCleared, sigmoidStations, type SigmoidRun } from "@/lib/sigmoid";
import { UNSEEN_KEY, parseUnseen, unseenCleared, unseenStations, type UnseenRun } from "@/lib/unseen";
import {
  UNSEENLOGLOSS_KEY,
  parseUnseenLogLoss,
  unseenLogLossCleared,
  unseenLogLossStations,
  type UnseenLogLossRun,
} from "@/lib/unseen-logloss";
import {
  UNSEENGRAD_KEY,
  parseUnseenGrad,
  unseenGradCleared,
  unseenGradStations,
  type UnseenGradRun,
} from "@/lib/unseen-grad";
import {
  LOGSECOND_KEY,
  logSecondCleared,
  logSecondStations,
  parseLogSecond,
  type LogSecondRun,
} from "@/lib/log-second";
import {
  LOGBIAS_KEY,
  logBiasCleared,
  logBiasStations,
  parseLogBias,
  type LogBiasRun,
} from "@/lib/log-bias";
import {
  BIASGRAD_KEY,
  biasGradCleared,
  biasGradStations,
  parseBiasGrad,
  type BiasGradRun,
} from "@/lib/bias-grad";
import {
  BIASSTEP_KEY,
  biasStepCleared,
  biasStepStations,
  parseBiasStep,
  type BiasStepRun,
} from "@/lib/bias-step";
import {
  BIASAFTER_KEY,
  biasAfterCleared,
  biasAfterStations,
  parseBiasAfter,
  type BiasAfterRun,
} from "@/lib/bias-after";
import {
  JOINTSTEP_KEY,
  jointStepCleared,
  jointStepStations,
  parseJointStep,
  type JointStepRun,
} from "@/lib/joint-step";
import {
  JOINTAFTER_KEY,
  jointAfterCleared,
  jointAfterStations,
  parseJointAfter,
  type JointAfterRun,
} from "@/lib/joint-after";
import {
  JOINTAGAIN_KEY,
  jointAgainCleared,
  jointAgainStations,
  parseJointAgain,
  type JointAgainRun,
} from "@/lib/joint-again";
import {
  JOINTSCORE_KEY,
  jointScoreCleared,
  jointScoreStations,
  parseJointScore,
  type JointScoreRun,
} from "@/lib/joint-score";
import {
  WITHROW_KEY,
  parseWithRow,
  withRowCleared,
  withRowStations,
  type WithRowRun,
} from "@/lib/with-row";
import {
  WITHSTEP_KEY,
  parseWithStep,
  withStepCleared,
  withStepStations,
  type WithStepRun,
} from "@/lib/with-step";
import {
  FLIPCOUNT_KEY,
  flipCountCleared,
  flipCountStations,
  parseFlipCount,
  type FlipCountRun,
} from "@/lib/flip-count";
import {
  FLIPSTEP_KEY,
  flipStepCleared,
  flipStepStations,
  parseFlipStep,
  type FlipStepRun,
} from "@/lib/flip-step";
import {
  FLIPSCORE_KEY,
  flipScoreCleared,
  flipScoreStations,
  parseFlipScore,
  type FlipScoreRun,
} from "@/lib/flip-score";
import {
  STILLUP_KEY,
  parseStillUp,
  stillUpCleared,
  stillUpStations,
  type StillUpRun,
} from "@/lib/still-up";
import {
  FLATROW_KEY,
  flatRowCleared,
  flatRowStations,
  parseFlatRow,
  type FlatRowRun,
} from "@/lib/flat-row";
import {
  CUTMOVES_KEY,
  cutMovesCleared,
  cutMovesStations,
  parseCutMoves,
  type CutMovesRun,
} from "@/lib/cut-moves";
import {
  THRESHOLD_KEY,
  parseThreshold,
  thresholdCleared,
  thresholdStations,
  type ThresholdRun,
} from "@/lib/threshold";

const cta =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-copper px-5 text-sm font-semibold text-paper";
const quiet =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-plate px-5 text-sm font-semibold text-ink";

export function ClassicalMap() {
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
  const run = pathname === "/classical" ? readRun() : null;
  const two = pathname === "/classical" ? readTwo() : null;
  const open = run !== null && (run.answers.length > 0 || run.choice !== null || run.completedAt != null);
  const twoOpen = two !== null && (two.answers.length > 0 || two.choice !== null || two.completedAt != null);
  const resid = pathname === "/classical" ? readResid() : null;
  const residOpen = resid !== null && (resid.answers.length > 0 || resid.choice !== null || resid.completedAt != null);
  const rate = pathname === "/classical" ? readRate() : null;
  const rateOpen = rate !== null && (rate.answers.length > 0 || rate.choice !== null || rate.completedAt != null);
  const baseline = pathname === "/classical" ? readBaseline() : null;
  const baselineOpen =
    baseline !== null && (baseline.answers.length > 0 || baseline.choice !== null || baseline.completedAt != null);
  const leak = pathname === "/classical" ? readLeak() : null;
  const leakOpen = leak !== null && (leak.answers.length > 0 || leak.choice !== null || leak.completedAt != null);
  const scale = pathname === "/classical" ? readScale() : null;
  const scaleOpen = scale !== null && (scale.answers.length > 0 || scale.choice !== null || scale.completedAt != null);
  const closed = pathname === "/classical" ? readClosed() : null;
  const closedOpen =
    closed !== null && (closed.answers.length > 0 || closed.choice !== null || closed.completedAt != null);
  const threshold = pathname === "/classical" ? readThreshold() : null;
  const thresholdOpen =
    threshold !== null &&
    (threshold.answers.length > 0 || threshold.choice !== null || threshold.completedAt != null);
  const confusion = pathname === "/classical" ? readConfusion() : null;
  const confusionOpen =
    confusion !== null &&
    (confusion.answers.length > 0 || confusion.choice !== null || confusion.completedAt != null);
  const accuracy = pathname === "/classical" ? readAccuracy() : null;
  const accuracyOpen =
    accuracy !== null &&
    (accuracy.answers.length > 0 || accuracy.choice !== null || accuracy.completedAt != null);
  const precision = pathname === "/classical" ? readPrecision() : null;
  const precisionOpen =
    precision !== null &&
    (precision.answers.length > 0 || precision.choice !== null || precision.completedAt != null);
  const unseen = pathname === "/classical" ? readUnseen() : null;
  const unseenOpen =
    unseen !== null && (unseen.answers.length > 0 || unseen.choice !== null || unseen.completedAt != null);
  const f1 = pathname === "/classical" ? readF1() : null;
  const f1Open = f1 !== null && (f1.answers.length > 0 || f1.choice !== null || f1.completedAt != null);
  const sigmoid = pathname === "/classical" ? readSigmoid() : null;
  const sigmoidOpen =
    sigmoid !== null && (sigmoid.answers.length > 0 || sigmoid.choice !== null || sigmoid.completedAt != null);
  const logLoss = pathname === "/classical" ? readLogLoss() : null;
  const logLossOpen =
    logLoss !== null && (logLoss.answers.length > 0 || logLoss.choice !== null || logLoss.completedAt != null);
  const trainLogLoss = pathname === "/classical" ? readTrainLogLoss() : null;
  const trainLogLossOpen =
    trainLogLoss !== null &&
    (trainLogLoss.answers.length > 0 || trainLogLoss.choice !== null || trainLogLoss.completedAt != null);
  const logStep = pathname === "/classical" ? readLogStep() : null;
  const logStepOpen =
    logStep !== null && (logStep.answers.length > 0 || logStep.choice !== null || logStep.completedAt != null);
  const logAfter = pathname === "/classical" ? readLogAfter() : null;
  const logAfterOpen =
    logAfter !== null &&
    (logAfter.answers.length > 0 || logAfter.choice !== null || logAfter.completedAt != null);
  const unseenLogLoss = pathname === "/classical" ? readUnseenLogLoss() : null;
  const unseenLogLossOpen =
    unseenLogLoss !== null &&
    (unseenLogLoss.answers.length > 0 || unseenLogLoss.choice !== null || unseenLogLoss.completedAt != null);
  const unseenGrad = pathname === "/classical" ? readUnseenGrad() : null;
  const unseenGradOpen =
    unseenGrad !== null &&
    (unseenGrad.answers.length > 0 || unseenGrad.choice !== null || unseenGrad.completedAt != null);
  const logSecond = pathname === "/classical" ? readLogSecond() : null;
  const logSecondOpen =
    logSecond !== null &&
    (logSecond.answers.length > 0 || logSecond.choice !== null || logSecond.completedAt != null);
  const logBias = pathname === "/classical" ? readLogBias() : null;
  const logBiasOpen =
    logBias !== null && (logBias.answers.length > 0 || logBias.choice !== null || logBias.completedAt != null);
  const biasGrad = pathname === "/classical" ? readBiasGrad() : null;
  const biasGradOpen =
    biasGrad !== null && (biasGrad.answers.length > 0 || biasGrad.choice !== null || biasGrad.completedAt != null);
  const biasStep = pathname === "/classical" ? readBiasStep() : null;
  const biasStepOpen =
    biasStep !== null && (biasStep.answers.length > 0 || biasStep.choice !== null || biasStep.completedAt != null);
  const biasAfter = pathname === "/classical" ? readBiasAfter() : null;
  const biasAfterOpen =
    biasAfter !== null &&
    (biasAfter.answers.length > 0 || biasAfter.choice !== null || biasAfter.completedAt != null);
  const jointStep = pathname === "/classical" ? readJointStep() : null;
  const jointStepOpen =
    jointStep !== null &&
    (jointStep.answers.length > 0 || jointStep.choice !== null || jointStep.completedAt != null);
  const jointAfter = pathname === "/classical" ? readJointAfter() : null;
  const jointAfterOpen =
    jointAfter !== null &&
    (jointAfter.answers.length > 0 || jointAfter.choice !== null || jointAfter.completedAt != null);
  const jointAgain = pathname === "/classical" ? readJointAgain() : null;
  const jointAgainOpen =
    jointAgain !== null &&
    (jointAgain.answers.length > 0 || jointAgain.choice !== null || jointAgain.completedAt != null);
  const jointScore = pathname === "/classical" ? readJointScore() : null;
  const jointScoreOpen =
    jointScore !== null &&
    (jointScore.answers.length > 0 || jointScore.choice !== null || jointScore.completedAt != null);
  const withRow = pathname === "/classical" ? readWithRow() : null;
  const withRowOpen =
    withRow !== null && (withRow.answers.length > 0 || withRow.choice !== null || withRow.completedAt != null);
  const withStep = pathname === "/classical" ? readWithStep() : null;
  const withStepOpen =
    withStep !== null && (withStep.answers.length > 0 || withStep.choice !== null || withStep.completedAt != null);
  const flipCount = pathname === "/classical" ? readFlipCount() : null;
  const flipCountOpen =
    flipCount !== null && (flipCount.answers.length > 0 || flipCount.choice !== null || flipCount.completedAt != null);
  const flipStep = pathname === "/classical" ? readFlipStep() : null;
  const flipStepOpen =
    flipStep !== null && (flipStep.answers.length > 0 || flipStep.choice !== null || flipStep.completedAt != null);
  const flipScore = pathname === "/classical" ? readFlipScore() : null;
  const flipScoreOpen =
    flipScore !== null &&
    (flipScore.answers.length > 0 || flipScore.choice !== null || flipScore.completedAt != null);
  const stillUp = pathname === "/classical" ? readStillUp() : null;
  const stillUpOpen =
    stillUp !== null && (stillUp.answers.length > 0 || stillUp.choice !== null || stillUp.completedAt != null);
  const flatRow = pathname === "/classical" ? readFlatRow() : null;
  const flatRowOpen =
    flatRow !== null && (flatRow.answers.length > 0 || flatRow.choice !== null || flatRow.completedAt != null);
  const cutMoves = pathname === "/classical" ? readCutMoves() : null;
  const cutMovesOpen =
    cutMoves !== null && (cutMoves.answers.length > 0 || cutMoves.choice !== null || cutMoves.completedAt != null);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" className="text-xs font-semibold tracking-[0.22em] text-copper">
          ATLAS
        </Link>
        <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Traditional ML</p>
      </header>
      <h1 className="mt-10 max-w-xl text-4xl font-semibold leading-[1.05]">
        Implement the model. Do not call fit.
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted">
        Regression has eight units. Thirty classification chapters are open below. Other modules are named, not built.
      </p>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
        Fit a line and the gradient descent lab come first. They are not on this list. The eight units
        below assume you have done both.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Link href="/beginner" className={quiet}>
          Fit a line
        </Link>
        <Link href="/lab" className={quiet}>
          Gradient descent lab
        </Link>
      </div>
      <h2 className="mt-10 text-xs font-semibold tracking-[0.14em] text-copper uppercase">Regression</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
        Predict a number. House prices come after these units.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <UnitCard
          kicker="Unit 1"
          title="A line with a bias"
          body={
            open && run
              ? `${regCleared(run)} of ${regressionStations.length} cleared.`
              : "Prediction, loss, partial, one update, and the step written by hand."
          }
          action={open ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/regression")}
          onReset={
            open
              ? () => {
                  sessionStorage.removeItem(REG_KEY);
                  router.push("/classical/regression");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 2"
          title="Two inputs"
          body={
            twoOpen && two
              ? `${twoCleared(two)} of ${twoStations.length} cleared.`
              : "The partial for w2 multiplies the residual by x2, not by x1."
          }
          action={twoOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/two")}
          onReset={
            twoOpen
              ? () => {
                  sessionStorage.removeItem(TWO_KEY);
                  router.push("/classical/two");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 3"
          title="Residuals"
          body={
            residOpen && resid
              ? `${residCleared(resid)} of ${residStations.length} cleared.`
              : "A negative residual means the prediction is too low. The sum can hide the loss."
          }
          action={residOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/residuals")}
          onReset={
            residOpen
              ? () => {
                  sessionStorage.removeItem(RESID_KEY);
                  router.push("/classical/residuals");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 4"
          title="Learning rate"
          body={
            rateOpen && rate
              ? `${rateCleared(rate)} of ${rateStations.length} cleared.`
              : "The same rate can finish a shallow line and step past the best weight on a steeper one."
          }
          action={rateOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/rate")}
          onReset={
            rateOpen
              ? () => {
                  sessionStorage.removeItem(RATE_KEY);
                  router.push("/classical/rate");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 5"
          title="Mean baseline"
          body={
            baselineOpen && baseline
              ? `${baselineCleared(baseline)} of ${baselineStations.length} cleared.`
              : "Predict the mean of y. A fitted line must beat it on a holdout, not only on training."
          }
          action={baselineOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/baseline")}
          onReset={
            baselineOpen
              ? () => {
                  sessionStorage.removeItem(BASELINE_KEY);
                  router.push("/classical/baseline");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 6"
          title="Target leakage"
          body={
            leakOpen && leak
              ? `${leakCleared(leak)} of ${leakStations.length} cleared.`
              : "A column that copies y drives training loss to zero. It is not there at prediction time."
          }
          action={leakOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/leak")}
          onReset={
            leakOpen
              ? () => {
                  sessionStorage.removeItem(LEAK_KEY);
                  router.push("/classical/leak");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 7"
          title="Feature scale"
          body={
            scaleOpen && scale
              ? `${scaleCleared(scale)} of ${scaleStations.length} cleared.`
              : "A rate that moves a small column throws a much larger column past its weight."
          }
          action={scaleOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/scale")}
          onReset={
            scaleOpen
              ? () => {
                  sessionStorage.removeItem(SCALE_KEY);
                  router.push("/classical/scale");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Unit 8"
          title="Closed form"
          body={
            closedOpen && closed
              ? `${closedCleared(closed)} of ${closedStations.length} cleared.`
              : "The normal equations are the least-squares weights. One gradient step is not that point."
          }
          action={closedOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/closed")}
          onReset={
            closedOpen
              ? () => {
                  sessionStorage.removeItem(CLOSED_KEY);
                  router.push("/classical/closed");
                }
              : undefined
          }
        />
      </div>
      <h2 className="mt-12 text-xs font-semibold tracking-[0.14em] text-copper uppercase">Classification</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">Chapters ship one at a time. Ten are playable.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <UnitCard
          kicker="Chapter 1"
          title="A threshold"
          body={
            thresholdOpen && threshold
              ? `${thresholdCleared(threshold)} of ${thresholdStations.length} cleared.`
              : "Predict label 1 when x crosses a cutoff. Count false positives and false negatives."
          }
          action={thresholdOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/threshold")}
          onReset={
            thresholdOpen
              ? () => {
                  sessionStorage.removeItem(THRESHOLD_KEY);
                  router.push("/classical/threshold");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 2"
          title="Confusion matrix"
          body={
            confusionOpen && confusion
              ? `${confusionCleared(confusion)} of ${confusionStations.length} cleared.`
              : "Count true and false positives and negatives on the same threshold rule."
          }
          action={confusionOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/confusion")}
          onReset={
            confusionOpen
              ? () => {
                  sessionStorage.removeItem(CONFUSION_KEY);
                  router.push("/classical/confusion");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 3"
          title="Accuracy vs cost"
          body={
            accuracyOpen && accuracy
              ? `${accuracyCleared(accuracy)} of ${accuracyStations.length} cleared.`
              : "Percent correct on training versus a skewed serve batch and the always-zero shortcut."
          }
          action={accuracyOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/accuracy")}
          onReset={
            accuracyOpen
              ? () => {
                  sessionStorage.removeItem(ACCURACY_KEY);
                  router.push("/classical/accuracy");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 4"
          title="Precision and recall"
          body={
            precisionOpen && precision
              ? `${precisionCleared(precision)} of ${precisionStations.length} cleared.`
              : "TP ÷ (TP + FP) and TP ÷ (TP + FN) at T = 2 and T = 5 on training."
          }
          action={precisionOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/precision")}
          onReset={
            precisionOpen
              ? () => {
                  sessionStorage.removeItem(PRECISION_KEY);
                  router.push("/classical/precision");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 5"
          title="Unseen threshold"
          body={
            unseenOpen && unseen
              ? `${unseenCleared(unseen)} of ${unseenStations.length} cleared.`
              : "Pick a cutoff on a new scoring table — not the chapter 1 training points."
          }
          action={unseenOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/unseen")}
          onReset={
            unseenOpen
              ? () => {
                  sessionStorage.removeItem(UNSEEN_KEY);
                  router.push("/classical/unseen");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 6"
          title="F1 score"
          body={
            f1Open && f1
              ? `${f1Cleared(f1)} of ${f1Stations.length} cleared.`
              : "Balance precision and recall when both must hold; compare F1 at T = 2, 3, and 5."
          }
          action={f1Open ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/f1")}
          onReset={
            f1Open
              ? () => {
                  sessionStorage.removeItem(F1_KEY);
                  router.push("/classical/f1");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 7"
          title="A sigmoid"
          body={
            sigmoidOpen && sigmoid
              ? `${sigmoidCleared(sigmoid)} of ${sigmoidStations.length} cleared.`
              : "Soft scores σ(x − 3) before the hard rule; same cutoff as chapter 1."
          }
          action={sigmoidOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/sigmoid")}
          onReset={
            sigmoidOpen
              ? () => {
                  sessionStorage.removeItem(SIGMOID_KEY);
                  router.push("/classical/sigmoid");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 8"
          title="Log loss"
          body={
            logLossOpen && logLoss
              ? `${logLossCleared(logLoss)} of ${logLossStations.length} cleared.`
              : "−log p for y = 1 on the chapter 7 soft scores; see confident mistakes cost more."
          }
          action={logLossOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/log-loss")}
          onReset={
            logLossOpen
              ? () => {
                  sessionStorage.removeItem(LOGLOSS_KEY);
                  router.push("/classical/log-loss");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 9"
          title="Training log loss"
          body={
            trainLogLossOpen && trainLogLoss
              ? `${trainLogLossCleared(trainLogLoss)} of ${trainLogLossStations.length} cleared.`
              : "Sum row log losses on the chapter 1 table; total 0.88 at σ(x − 3)."
          }
          action={trainLogLossOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/train-logloss")}
          onReset={
            trainLogLossOpen
              ? () => {
                  sessionStorage.removeItem(TRAINLOGLOSS_KEY);
                  router.push("/classical/train-logloss");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 10"
          title="One log loss step"
          body={
            logStepOpen && logStep
              ? `${logStepCleared(logStep)} of ${logStepStations.length} cleared.`
              : "One descent step on w for σ(w(x − 3)); training ∂L/∂w ≈ −1.01 at w = 1."
          }
          action={logStepOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/log-step")}
          onReset={
            logStepOpen
              ? () => {
                  sessionStorage.removeItem(LOGSTEP_KEY);
                  router.push("/classical/log-step");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 11"
          title="Loss after step"
          body={
            logAfterOpen && logAfter
              ? `${logAfterCleared(logAfter)} of ${logAfterStations.length} cleared.`
              : "Re-sum training log loss at w = 1.10; 0.88 falls to 0.78."
          }
          action={logAfterOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/log-after")}
          onReset={
            logAfterOpen
              ? () => {
                  sessionStorage.removeItem(LOGAFTER_KEY);
                  router.push("/classical/log-after");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 12"
          title="Unseen log loss"
          body={
            unseenLogLossOpen && unseenLogLoss
              ? `${unseenLogLossCleared(unseenLogLoss)} of ${unseenLogLossStations.length} cleared.`
              : "Chapter 5 unseen rows at w = 1.10; total 1.03 vs training 0.78."
          }
          action={unseenLogLossOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/unseen-logloss")}
          onReset={
            unseenLogLossOpen
              ? () => {
                  sessionStorage.removeItem(UNSEENLOGLOSS_KEY);
                  router.push("/classical/unseen-logloss");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 13"
          title="Unseen gradient"
          body={
            unseenGradOpen && unseenGrad
              ? `${unseenGradCleared(unseenGrad)} of ${unseenGradStations.length} cleared.`
              : "∂L/∂w on unseen at w = 1.10; (3, 1) is 0, sum about −0.40 vs training −0.90."
          }
          action={unseenGradOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/unseen-grad")}
          onReset={
            unseenGradOpen
              ? () => {
                  sessionStorage.removeItem(UNSEENGRAD_KEY);
                  router.push("/classical/unseen-grad");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 14"
          title="Second log loss step"
          body={
            logSecondOpen && logSecond
              ? `${logSecondCleared(logSecond)} of ${logSecondStations.length} cleared.`
              : "Another training step from w = 1.10 → 1.19; training loss 0.71, cutoff still 0.69."
          }
          action={logSecondOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/log-second")}
          onReset={
            logSecondOpen
              ? () => {
                  sessionStorage.removeItem(LOGSECOND_KEY);
                  router.push("/classical/log-second");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 15"
          title="A bias term"
          body={
            logBiasOpen && logBias
              ? `${logBiasCleared(logBias)} of ${logBiasStations.length} cleared.`
              : "σ(w(x − 3) + b) at w = 1, b = 1 moves (3, 1) to p = 0.73 and slides p = 0.5 to x = 2."
          }
          action={logBiasOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/log-bias")}
          onReset={
            logBiasOpen
              ? () => {
                  sessionStorage.removeItem(LOGBIAS_KEY);
                  router.push("/classical/log-bias");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 16"
          title="Bias gradient"
          body={
            biasGradOpen && biasGrad
              ? `${biasGradCleared(biasGrad)} of ${biasGradStations.length} cleared.`
              : "∂L/∂b = p − y. At (3, 1) that is −0.27, while ∂L/∂w is 0."
          }
          action={biasGradOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/bias-grad")}
          onReset={
            biasGradOpen
              ? () => {
                  sessionStorage.removeItem(BIASGRAD_KEY);
                  router.push("/classical/bias-grad");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 17"
          title="One bias step"
          body={
            biasStepOpen && biasStep
              ? `${biasStepCleared(biasStep)} of ${biasStepStations.length} cleared.`
              : "Training ∂L/∂b ≈ 0.60. One step with w fixed moves b from 1 to 0.94."
          }
          action={biasStepOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/bias-step")}
          onReset={
            biasStepOpen
              ? () => {
                  sessionStorage.removeItem(BIASSTEP_KEY);
                  router.push("/classical/bias-step");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 18"
          title="Loss after bias"
          body={
            biasAfterOpen && biasAfter
              ? `${biasAfterCleared(biasAfter)} of ${biasAfterStations.length} cleared.`
              : "Training sum 1.18 → 1.16. Unseen (3, 1) rises from 0.31 to 0.33."
          }
          action={biasAfterOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/bias-after")}
          onReset={
            biasAfterOpen
              ? () => {
                  sessionStorage.removeItem(BIASAFTER_KEY);
                  router.push("/classical/bias-after");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 19"
          title="One joint step"
          body={
            jointStepOpen && jointStep
              ? `${jointStepCleared(jointStep)} of ${jointStepStations.length} cleared.`
              : "Step w and b from the same point: ∂L/∂w ≈ −1.25, ∂L/∂b ≈ 0.60 → w = 1.13, b = 0.94."
          }
          action={jointStepOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/joint-step")}
          onReset={
            jointStepOpen
              ? () => {
                  sessionStorage.removeItem(JOINTSTEP_KEY);
                  router.push("/classical/joint-step");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 20"
          title="Loss after joint step"
          body={
            jointAfterOpen && jointAfter
              ? `${jointAfterCleared(jointAfter)} of ${jointAfterStations.length} cleared.`
              : "Training sum falls to 1.00. Cutoff row stays 0.33 because the logit there is b."
          }
          action={jointAfterOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/joint-after")}
          onReset={
            jointAfterOpen
              ? () => {
                  sessionStorage.removeItem(JOINTAFTER_KEY);
                  router.push("/classical/joint-after");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 21"
          title="Second joint step"
          body={
            jointAgainOpen && jointAgain
              ? `${jointAgainCleared(jointAgain)} of ${jointAgainStations.length} cleared.`
              : "Recompute at w = 1.13, b = 0.94. ∂L/∂b ≈ 0.51 still lowers b, even though (3, 1) wants it up."
          }
          action={jointAgainOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/joint-again")}
          onReset={
            jointAgainOpen
              ? () => {
                  sessionStorage.removeItem(JOINTAGAIN_KEY);
                  router.push("/classical/joint-again");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 22"
          title="Score the second step"
          body={
            jointScoreOpen && jointScore
              ? `${jointScoreCleared(jointScore)} of ${jointScoreStations.length} cleared.`
              : "Training sum 1.00 → 0.87. Cutoff row 0.33 → 0.34 because b fell again."
          }
          action={jointScoreOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/joint-score")}
          onReset={
            jointScoreOpen
              ? () => {
                  sessionStorage.removeItem(JOINTSCORE_KEY);
                  router.push("/classical/joint-score");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 23"
          title="Count the cutoff"
          body={
            withRowOpen && withRow
              ? `${withRowCleared(withRow)} of ${withRowStations.length} cleared.`
              : "Add (3, 1) to ∂L/∂b: 0.51 + (−0.28) = 0.23. Still positive, and smaller."
          }
          action={withRowOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/with-row")}
          onReset={
            withRowOpen
              ? () => {
                  sessionStorage.removeItem(WITHROW_KEY);
                  router.push("/classical/with-row");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 24"
          title="Step with the cutoff"
          body={
            withStepOpen && withStep
              ? `${withStepCleared(withStep)} of ${withStepStations.length} cleared.`
              : "b stops at 0.92 instead of 0.89. Cutoff loss stays 0.33. Training stays 1.00."
          }
          action={withStepOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/with-step")}
          onReset={
            withStepOpen
              ? () => {
                  sessionStorage.removeItem(WITHSTEP_KEY);
                  router.push("/classical/with-step");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 25"
          title="Copies that flip"
          body={
            flipCountOpen && flipCount
              ? `${flipCountCleared(flipCount)} of ${flipCountStations.length} cleared.`
              : "Two copies of (3, 1) make ∂L/∂b = −0.05. One copy leaves it positive."
          }
          action={flipCountOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/flip-count")}
          onReset={
            flipCountOpen
              ? () => {
                  sessionStorage.removeItem(FLIPCOUNT_KEY);
                  router.push("/classical/flip-count");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 26"
          title="Step on three copies"
          body={
            flipStepOpen && flipStep
              ? `${flipStepCleared(flipStep)} of ${flipStepStations.length} cleared.`
              : "Three copies make ∂L/∂b = −0.33, so b rises from 0.94 to 0.97."
          }
          action={flipStepOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/flip-step")}
          onReset={
            flipStepOpen
              ? () => {
                  sessionStorage.removeItem(FLIPSTEP_KEY);
                  router.push("/classical/flip-step");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 27"
          title="Score three copies"
          body={
            flipScoreOpen && flipScore
              ? `${flipScoreCleared(flipScore)} of ${flipScoreStations.length} cleared.`
              : "Training loss rises 1.00 to 1.03. The cutoff row falls 0.33 to 0.31."
          }
          action={flipScoreOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/flip-score")}
          onReset={
            flipScoreOpen
              ? () => {
                  sessionStorage.removeItem(FLIPSCORE_KEY);
                  router.push("/classical/flip-score");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 28"
          title="Still raising b"
          body={
            stillUpOpen && stillUp
              ? `${stillUpCleared(stillUp)} of ${stillUpStations.length} cleared.`
              : "At b = 0.97 the three-copy gradient is still −0.30, so b rises to 1.00."
          }
          action={stillUpOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/still-up")}
          onReset={
            stillUpOpen
              ? () => {
                  sessionStorage.removeItem(STILLUP_KEY);
                  router.push("/classical/still-up");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 29"
          title="Cutoff stays flat"
          body={
            flatRowOpen && flatRow
              ? `${flatRowCleared(flatRow)} of ${flatRowStations.length} cleared.`
              : "Training loss rises 1.03 to 1.04. The cutoff loss stays 0.31 because p stays 0.73."
          }
          action={flatRowOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/flat-row")}
          onReset={
            flatRowOpen
              ? () => {
                  sessionStorage.removeItem(FLATROW_KEY);
                  router.push("/classical/flat-row");
                }
              : undefined
          }
        />
        <UnitCard
          kicker="Chapter 30"
          title="The cutoff moves"
          body={
            cutMovesOpen && cutMoves
              ? `${cutMovesCleared(cutMoves)} of ${cutMovesStations.length} cleared.`
              : "b rises to 1.03. Cutoff loss falls 0.31 to 0.30. Training loss rises 1.04 to 1.06."
          }
          action={cutMovesOpen ? "Continue" : "Begin"}
          onOpen={() => router.push("/classical/cut-moves")}
          onReset={
            cutMovesOpen
              ? () => {
                  sessionStorage.removeItem(CUTMOVES_KEY);
                  router.push("/classical/cut-moves");
                }
              : undefined
          }
        />
      </div>
      <h2 className="mt-12 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Not open</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {classicalModules
          .filter((mod) => mod.status !== "open" && mod.id !== "classification")
          .map((mod) => (
            <li key={mod.id} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <p className="text-sm font-semibold">{mod.title}</p>
              <p className="text-sm leading-6 text-muted">{mod.objective}</p>
            </li>
          ))}
      </ul>
    </main>
  );
}

function UnitCard({
  kicker,
  title,
  body,
  action,
  onOpen,
  onReset,
}: {
  kicker: string;
  title: string;
  body: string;
  action: string;
  onOpen: () => void;
  onReset?: () => void;
}) {
  return (
    <section className="rounded-2xl border border-copper bg-plate p-4">
      <p className="text-xs font-semibold tracking-[0.14em] text-copper uppercase">{kicker}</p>
      <h2 className="mt-2 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className={cta} type="button" onClick={onOpen}>
          {action}
        </button>
        {onReset ? (
          <button className={quiet} type="button" onClick={onReset}>
            Start over
          </button>
        ) : null}
      </div>
    </section>
  );
}

function readConfusion(): ConfusionRun | null {
  try {
    return parseConfusion(sessionStorage.getItem(CONFUSION_KEY));
  } catch {
    return null;
  }
}

function readAccuracy(): AccuracyRun | null {
  try {
    return parseAccuracy(sessionStorage.getItem(ACCURACY_KEY));
  } catch {
    return null;
  }
}

function readPrecision(): PrecisionRun | null {
  try {
    return parsePrecision(sessionStorage.getItem(PRECISION_KEY));
  } catch {
    return null;
  }
}

function readUnseen(): UnseenRun | null {
  try {
    return parseUnseen(sessionStorage.getItem(UNSEEN_KEY));
  } catch {
    return null;
  }
}

function readF1(): F1Run | null {
  try {
    return parseF1(sessionStorage.getItem(F1_KEY));
  } catch {
    return null;
  }
}

function readSigmoid(): SigmoidRun | null {
  try {
    return parseSigmoid(sessionStorage.getItem(SIGMOID_KEY));
  } catch {
    return null;
  }
}

function readLogLoss(): LogLossRun | null {
  try {
    return parseLogLoss(sessionStorage.getItem(LOGLOSS_KEY));
  } catch {
    return null;
  }
}

function readTrainLogLoss(): TrainLogLossRun | null {
  try {
    return parseTrainLogLoss(sessionStorage.getItem(TRAINLOGLOSS_KEY));
  } catch {
    return null;
  }
}

function readLogStep(): LogStepRun | null {
  try {
    return parseLogStep(sessionStorage.getItem(LOGSTEP_KEY));
  } catch {
    return null;
  }
}

function readLogAfter(): LogAfterRun | null {
  try {
    return parseLogAfter(sessionStorage.getItem(LOGAFTER_KEY));
  } catch {
    return null;
  }
}

function readUnseenLogLoss(): UnseenLogLossRun | null {
  try {
    return parseUnseenLogLoss(sessionStorage.getItem(UNSEENLOGLOSS_KEY));
  } catch {
    return null;
  }
}

function readUnseenGrad(): UnseenGradRun | null {
  try {
    return parseUnseenGrad(sessionStorage.getItem(UNSEENGRAD_KEY));
  } catch {
    return null;
  }
}

function readLogSecond(): LogSecondRun | null {
  try {
    return parseLogSecond(sessionStorage.getItem(LOGSECOND_KEY));
  } catch {
    return null;
  }
}

function readLogBias(): LogBiasRun | null {
  try {
    return parseLogBias(sessionStorage.getItem(LOGBIAS_KEY));
  } catch {
    return null;
  }
}

function readBiasGrad(): BiasGradRun | null {
  try {
    return parseBiasGrad(sessionStorage.getItem(BIASGRAD_KEY));
  } catch {
    return null;
  }
}

function readBiasStep(): BiasStepRun | null {
  try {
    return parseBiasStep(sessionStorage.getItem(BIASSTEP_KEY));
  } catch {
    return null;
  }
}

function readBiasAfter(): BiasAfterRun | null {
  try {
    return parseBiasAfter(sessionStorage.getItem(BIASAFTER_KEY));
  } catch {
    return null;
  }
}

function readJointStep(): JointStepRun | null {
  try {
    return parseJointStep(sessionStorage.getItem(JOINTSTEP_KEY));
  } catch {
    return null;
  }
}

function readJointAfter(): JointAfterRun | null {
  try {
    return parseJointAfter(sessionStorage.getItem(JOINTAFTER_KEY));
  } catch {
    return null;
  }
}

function readJointAgain(): JointAgainRun | null {
  try {
    return parseJointAgain(sessionStorage.getItem(JOINTAGAIN_KEY));
  } catch {
    return null;
  }
}

function readJointScore(): JointScoreRun | null {
  try {
    return parseJointScore(sessionStorage.getItem(JOINTSCORE_KEY));
  } catch {
    return null;
  }
}

function readWithRow(): WithRowRun | null {
  try {
    return parseWithRow(sessionStorage.getItem(WITHROW_KEY));
  } catch {
    return null;
  }
}

function readWithStep(): WithStepRun | null {
  try {
    return parseWithStep(sessionStorage.getItem(WITHSTEP_KEY));
  } catch {
    return null;
  }
}

function readFlipCount(): FlipCountRun | null {
  try {
    return parseFlipCount(sessionStorage.getItem(FLIPCOUNT_KEY));
  } catch {
    return null;
  }
}

function readFlipStep(): FlipStepRun | null {
  try {
    return parseFlipStep(sessionStorage.getItem(FLIPSTEP_KEY));
  } catch {
    return null;
  }
}

function readFlipScore(): FlipScoreRun | null {
  try {
    return parseFlipScore(sessionStorage.getItem(FLIPSCORE_KEY));
  } catch {
    return null;
  }
}

function readStillUp(): StillUpRun | null {
  try {
    return parseStillUp(sessionStorage.getItem(STILLUP_KEY));
  } catch {
    return null;
  }
}

function readFlatRow(): FlatRowRun | null {
  try {
    return parseFlatRow(sessionStorage.getItem(FLATROW_KEY));
  } catch {
    return null;
  }
}

function readCutMoves(): CutMovesRun | null {
  try {
    return parseCutMoves(sessionStorage.getItem(CUTMOVES_KEY));
  } catch {
    return null;
  }
}

function readThreshold(): ThresholdRun | null {
  try {
    return parseThreshold(sessionStorage.getItem(THRESHOLD_KEY));
  } catch {
    return null;
  }
}

function readClosed(): ClosedRun | null {
  try {
    return parseClosed(sessionStorage.getItem(CLOSED_KEY));
  } catch {
    return null;
  }
}

function readScale(): ScaleRun | null {
  try {
    return parseScale(sessionStorage.getItem(SCALE_KEY));
  } catch {
    return null;
  }
}

function readLeak(): LeakRun | null {
  try {
    return parseLeak(sessionStorage.getItem(LEAK_KEY));
  } catch {
    return null;
  }
}

function readBaseline(): BaselineRun | null {
  try {
    return parseBaseline(sessionStorage.getItem(BASELINE_KEY));
  } catch {
    return null;
  }
}

function readRate(): RateRun | null {
  try {
    return parseRate(sessionStorage.getItem(RATE_KEY));
  } catch {
    return null;
  }
}

function readResid(): ResidRun | null {
  try {
    return parseResid(sessionStorage.getItem(RESID_KEY));
  } catch {
    return null;
  }
}

function readTwo(): TwoRun | null {
  try {
    return parseTwo(sessionStorage.getItem(TWO_KEY));
  } catch {
    return null;
  }
}

function readRun(): RegRun | null {
  try {
    return parseReg(sessionStorage.getItem(REG_KEY));
  } catch {
    return null;
  }
}
