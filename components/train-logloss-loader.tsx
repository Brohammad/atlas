"use client";

import dynamic from "next/dynamic";

const TrainLogLossLab = dynamic(
  () => import("@/components/train-logloss-lab").then((mod) => mod.TrainLogLossLab),
  {
    ssr: false,
    loading: () => (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
      </main>
    ),
  },
);

export function TrainLogLossLoader() {
  return <TrainLogLossLab />;
}