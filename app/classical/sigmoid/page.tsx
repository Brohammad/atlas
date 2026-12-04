import type { Metadata } from "next";
import { SigmoidLoader } from "@/components/sigmoid-loader";

export const metadata: Metadata = {
  title: "Atlas — A sigmoid",
  description: "Classification chapter 7: soft scores σ(x − T) before the hard threshold rule.",
};

export default function SigmoidPage() {
  return <SigmoidLoader />;
}