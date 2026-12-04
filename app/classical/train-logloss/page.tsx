import type { Metadata } from "next";
import { TrainLogLossLoader } from "@/components/train-logloss-loader";

export const metadata: Metadata = {
  title: "Atlas — Training log loss",
  description: "Classification chapter 9: sum one-point log losses on the chapter 1 training table.",
};

export default function TrainLogLossPage() {
  return <TrainLogLossLoader />;
}