import type { Metadata } from "next";
import { AccuracyLoader } from "@/components/accuracy-loader";

export const metadata: Metadata = {
  title: "Atlas — Accuracy vs cost",
  description: "Classification chapter 3: percent correct on training versus an imbalanced serve batch.",
};

export default function AccuracyPage() {
  return <AccuracyLoader />;
}