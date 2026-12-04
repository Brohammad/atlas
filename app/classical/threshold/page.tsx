import type { Metadata } from "next";
import { ThresholdLoader } from "@/components/threshold-loader";

export const metadata: Metadata = {
  title: "Atlas — A threshold",
  description: "Classification chapter 1: predict a class when x crosses a threshold.",
};

export default function ThresholdPage() {
  return <ThresholdLoader />;
}