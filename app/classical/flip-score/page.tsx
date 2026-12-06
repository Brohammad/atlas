import type { Metadata } from "next";
import { FlipScoreLoader } from "@/components/flip-score-loader";

export const metadata: Metadata = {
  title: "Atlas — Score three copies",
  description: "Classification chapter 27: repeating the cutoff helps that row and raises training loss.",
};

export default function FlipScorePage() {
  return <FlipScoreLoader />;
}