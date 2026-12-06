import type { Metadata } from "next";
import { JointScoreLoader } from "@/components/joint-score-loader";

export const metadata: Metadata = {
  title: "Atlas — Score the second joint step",
  description: "Classification chapter 22: training loss falls again while the cutoff row gets worse.",
};

export default function JointScorePage() {
  return <JointScoreLoader />;
}