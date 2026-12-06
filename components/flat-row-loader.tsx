"use client";

import dynamic from "next/dynamic";

const FlatRowLab = dynamic(() => import("@/components/flat-row-lab").then((mod) => mod.FlatRowLab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function FlatRowLoader() {
  return <FlatRowLab />;
}