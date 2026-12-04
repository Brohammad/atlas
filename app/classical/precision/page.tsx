import type { Metadata } from "next";
import { PrecisionLoader } from "@/components/precision-loader";

export const metadata: Metadata = {
  title: "Atlas — Precision and recall",
  description: "Classification chapter 4: precision and recall on the threshold rule at T = 2 and T = 5.",
};

export default function PrecisionPage() {
  return <PrecisionLoader />;
}