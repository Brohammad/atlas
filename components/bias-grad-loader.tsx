"use client";

import dynamic from "next/dynamic";

const BiasGradLab = dynamic(() => import("@/components/bias-grad-lab").then((mod) => mod.BiasGradLab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function BiasGradLoader() {
  return <BiasGradLab />;
}