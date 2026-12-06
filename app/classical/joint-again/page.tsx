import type { Metadata } from "next";
import { JointAgainLoader } from "@/components/joint-again-loader";

export const metadata: Metadata = {
  title: "Atlas — Second joint step",
  description: "Classification chapter 21: recompute ∂L/∂w and ∂L/∂b at w = 1.13, b = 0.94.",
};

export default function JointAgainPage() {
  return <JointAgainLoader />;
}