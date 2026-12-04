import type { Metadata } from "next";
import { LogAfterLoader } from "@/components/log-after-loader";

export const metadata: Metadata = {
  title: "Atlas — Loss after one step",
  description: "Classification chapter 11: training log loss at w = 1.10 after one gradient step.",
};

export default function LogAfterPage() {
  return <LogAfterLoader />;
}