import type { Metadata } from "next";
import { CutMovesLoader } from "@/components/cut-moves-loader";

export const metadata: Metadata = {
  title: "Atlas — The cutoff moves",
  description: "Classification chapter 30: b = 1.03 drops the cutoff loss to 0.30 and raises training loss to 1.06.",
};

export default function CutMovesPage() {
  return <CutMovesLoader />;
}