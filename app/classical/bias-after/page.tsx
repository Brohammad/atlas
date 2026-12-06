import type { Metadata } from "next";
import { BiasAfterLoader } from "@/components/bias-after-loader";

export const metadata: Metadata = {
  title: "Atlas — Loss after bias",
  description: "Classification chapter 18: training loss after the bias step, and the cutoff row that gets worse.",
};

export default function BiasAfterPage() {
  return <BiasAfterLoader />;
}