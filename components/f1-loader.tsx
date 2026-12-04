"use client";

import dynamic from "next/dynamic";

const F1Lab = dynamic(() => import("@/components/f1-lab").then((mod) => mod.F1Lab), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs font-semibold tracking-[0.22em] text-copper">ATLAS</p>
    </main>
  ),
});

export function F1Loader() {
  return <F1Lab />;
}