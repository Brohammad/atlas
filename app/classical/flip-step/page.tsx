import type { Metadata } from "next";
import { FlipStepLoader } from "@/components/flip-step-loader";

export const metadata: Metadata = {
  title: "Atlas — Step on three copies",
  description: "Classification chapter 26: three copies of (3, 1) raise b from 0.94 to 0.97.",
};

export default function FlipStepPage() {
  return <FlipStepLoader />;
}