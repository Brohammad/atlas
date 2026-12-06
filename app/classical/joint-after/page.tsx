import type { Metadata } from "next";
import { JointAfterLoader } from "@/components/joint-after-loader";

export const metadata: Metadata = {
  title: "Atlas — Loss after the joint step",
  description: "Classification chapter 20: training and unseen loss after stepping w and b together.",
};

export default function JointAfterPage() {
  return <JointAfterLoader />;
}