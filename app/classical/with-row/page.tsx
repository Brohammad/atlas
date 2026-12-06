import type { Metadata } from "next";
import { WithRowLoader } from "@/components/with-row-loader";

export const metadata: Metadata = {
  title: "Atlas — Count the cutoff",
  description: "Classification chapter 23: add (3, 1) to the bias gradient.",
};

export default function WithRowPage() {
  return <WithRowLoader />;
}