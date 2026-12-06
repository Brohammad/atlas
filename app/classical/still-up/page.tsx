import type { Metadata } from "next";
import { StillUpLoader } from "@/components/still-up-loader";

export const metadata: Metadata = {
  title: "Atlas — Still raising b",
  description: "Classification chapter 28: at b = 0.97 the three-copy gradient is still negative, so b rises to 1.00.",
};

export default function StillUpPage() {
  return <StillUpLoader />;
}