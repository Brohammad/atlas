import type { Metadata } from "next";
import { ClosedLoader } from "@/components/closed-loader";

export const metadata: Metadata = {
  title: "Atlas — Closed form",
  description:
    "The normal equations are the least-squares weights. One gradient step on the same points is a different number.",
};

export default function ClosedPage() {
  return <ClosedLoader />;
}
