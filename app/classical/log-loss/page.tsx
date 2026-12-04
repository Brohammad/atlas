import type { Metadata } from "next";
import { LogLossLoader } from "@/components/log-loss-loader";

export const metadata: Metadata = {
  title: "Atlas — Log loss",
  description: "Classification chapter 8: binary log loss on soft scores from the sigmoid unit.",
};

export default function LogLossPage() {
  return <LogLossLoader />;
}