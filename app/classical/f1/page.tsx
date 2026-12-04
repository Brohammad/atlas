import type { Metadata } from "next";
import { F1Loader } from "@/components/f1-loader";

export const metadata: Metadata = {
  title: "Atlas — F1 score",
  description: "Classification chapter 6: combine precision and recall with F1 on the threshold rule.",
};

export default function F1Page() {
  return <F1Loader />;
}