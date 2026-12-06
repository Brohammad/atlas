import type { Metadata } from "next";
import { JointStepLoader } from "@/components/joint-step-loader";

export const metadata: Metadata = {
  title: "Atlas — One joint step",
  description: "Classification chapter 19: one descent step on w and b together.",
};

export default function JointStepPage() {
  return <JointStepLoader />;
}