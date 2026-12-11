import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { BeyondTheFrames } from "@/components/storytelling/BeyondTheFrames";
import { playCategories } from "@/content/playground";
import styles from "./playground.module.css";

export const metadata: Metadata = {
  title: "Playground",
  description: "Motion, brand design, photography and experiments by Vishnu R Prem.",
  alternates: { canonical: "/playground" },
};

export default function PlaygroundPage() {
  return (
    <>
      <PageHeader
        scene="Scene 05"
        label="Beyond the frames"
        lines={[
          <>The</>,
          <>
            <em className="t-serif">workshop.</em>
          </>,
        ]}
        lead="Where I keep the motion studies, brand work, photographs from the road, and the things I build just to learn how."
      >
        <ul className={styles.cats}>
          {playCategories.map((c) => (
            <li key={c.id}>
              <strong>{c.label}</strong>
              <span>{c.blurb}</span>
            </li>
          ))}
        </ul>
      </PageHeader>
      <BeyondTheFrames showHeader={false} />
    </>
  );
}
