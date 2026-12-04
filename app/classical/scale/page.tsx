import type { Metadata } from "next";
import { ScaleLoader } from "@/components/scale-loader";

export const metadata: Metadata = {
  title: "Atlas — Feature scale",
  description:
    "Two columns with different magnitudes. A rate that moves the small weight throws the large weight past its least-squares value.",
};

export default function ScalePage() {
  return <ScaleLoader />;
}
