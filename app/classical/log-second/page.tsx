import type { Metadata } from "next";
import { LogSecondLoader } from "@/components/log-second-loader";

export const metadata: Metadata = {
  title: "Atlas — Second log loss step",
  description: "Classification chapter 14: another training gradient step from w = 1.10.",
};

export default function LogSecondPage() {
  return <LogSecondLoader />;
}