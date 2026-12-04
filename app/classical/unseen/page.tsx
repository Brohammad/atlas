import type { Metadata } from "next";
import { UnseenLoader } from "@/components/unseen-loader";

export const metadata: Metadata = {
  title: "Atlas — Unseen threshold",
  description: "Classification chapter 5: pick a threshold on a new scoring table, not training.",
};

export default function UnseenPage() {
  return <UnseenLoader />;
}