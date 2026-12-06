"use client";

import dynamic from "next/dynamic";

const FlipCountLab = dynamic(() => import("@/components/flip-count-lab").then((mod) => mod.FlipCountLab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function FlipCountLoader() {
  return <FlipCountLab />;
}