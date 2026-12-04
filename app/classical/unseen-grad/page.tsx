import type { Metadata } from "next";
import { UnseenGradLoader } from "@/components/unseen-grad-loader";

export const metadata: Metadata = {
  title: "Atlas — Unseen gradient",
  description: "Classification chapter 13: ∂L/∂w on the unseen table at w = 1.10.",
};

export default function UnseenGradPage() {
  return <UnseenGradLoader />;
}