import type { Metadata } from "next";
import { FlipCountLoader } from "@/components/flip-count-loader";

export const metadata: Metadata = {
  title: "Atlas — Copies that flip the gradient",
  description: "Classification chapter 25: two copies of (3, 1) make ∂L/∂b negative.",
};

export default function FlipCountPage() {
  return <FlipCountLoader />;
}