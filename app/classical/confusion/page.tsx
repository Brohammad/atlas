import type { Metadata } from "next";
import { ConfusionLoader } from "@/components/confusion-loader";

export const metadata: Metadata = {
  title: "Atlas — Confusion matrix",
  description: "Classification chapter 2: name true and false positives on a threshold rule.",
};

export default function ConfusionPage() {
  return <ConfusionLoader />;
}