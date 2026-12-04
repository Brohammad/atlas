"use client";

import dynamic from "next/dynamic";

const ScaleLab = dynamic(() => import("@/components/scale-lab").then((mod) => mod.ScaleLab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function ScaleLoader() {
  return <ScaleLab />;
}
