import type { Metadata } from "next";
import { UnseenLogLossLoader } from "@/components/unseen-logloss-loader";

export const metadata: Metadata = {
  title: "Atlas — Unseen log loss",
  description: "Classification chapter 12: log loss on the unseen table at w = 1.10.",
};

export default function UnseenLogLossPage() {
  return <UnseenLogLossLoader />;
}