import type { Metadata } from "next";
import { WithStepLoader } from "@/components/with-step-loader";

export const metadata: Metadata = {
  title: "Atlas — Step with the cutoff",
  description: "Classification chapter 24: one bias step that includes (3, 1) in the gradient.",
};

export default function WithStepPage() {
  return <WithStepLoader />;
}