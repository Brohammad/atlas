import type { Metadata } from "next";
import { LogStepLoader } from "@/components/log-step-loader";

export const metadata: Metadata = {
  title: "Atlas — One log loss step",
  description: "Classification chapter 10: one gradient descent step on training log loss for σ(w(x − 3)).",
};

export default function LogStepPage() {
  return <LogStepLoader />;
}