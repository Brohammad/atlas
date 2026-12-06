import type { Metadata } from "next";
import { BiasGradLoader } from "@/components/bias-grad-loader";

export const metadata: Metadata = {
  title: "Atlas — Bias gradient",
  description: "Classification chapter 16: ∂L/∂b = p − y, including at the cutoff where ∂L/∂w is zero.",
};

export default function BiasGradPage() {
  return <BiasGradLoader />;
}