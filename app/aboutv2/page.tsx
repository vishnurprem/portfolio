import type { Metadata } from "next";
import { LifeExe } from "@/components/life-exe/LifeExe";

/** Story Mode — The Curious Kid. Work in progress: not linked, not indexed. See docs/life-exe/. */
export const metadata: Metadata = {
  title: "Story Mode — The Curious Kid",
  description: "Same kid. Bigger playground.",
  robots: { index: false, follow: false },
};

export default function AboutV2Page() {
  return <LifeExe />;
}
