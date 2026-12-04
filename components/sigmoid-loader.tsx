"use client";

import dynamic from "next/dynamic";

const SigmoidLab = dynamic(() => import("@/components/sigmoid-lab").then((mod) => mod.SigmoidLab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function SigmoidLoader() {
  return <SigmoidLab />;
}