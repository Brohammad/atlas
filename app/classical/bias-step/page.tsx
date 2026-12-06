import type { Metadata } from "next";
import { BiasStepLoader } from "@/components/bias-step-loader";

export const metadata: Metadata = {
  title: "Atlas — One bias step",
  description: "Classification chapter 17: one descent step on b from the training bias gradient.",
};

export default function BiasStepPage() {
  return <BiasStepLoader />;
}