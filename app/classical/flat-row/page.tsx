import type { Metadata } from "next";
import { FlatRowLoader } from "@/components/flat-row-loader";

export const metadata: Metadata = {
  title: "Atlas — Cutoff stays flat",
  description: "Classification chapter 29: b = 1.00 raises training loss and leaves the cutoff loss at 0.31.",
};

export default function FlatRowPage() {
  return <FlatRowLoader />;
}