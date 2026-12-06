import type { Metadata } from "next";
import { LogBiasLoader } from "@/components/log-bias-loader";

export const metadata: Metadata = {
  title: "Atlas — A bias term",
  description: "Classification chapter 15: σ(w(x − 3) + b) moves p at the cutoff.",
};

export default function LogBiasPage() {
  return <LogBiasLoader />;
}