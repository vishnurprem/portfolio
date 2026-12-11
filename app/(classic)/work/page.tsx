import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { NowShowing } from "@/components/projects/NowShowing";
import { archiveWork } from "@/content/playground";
import styles from "./work.module.css";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected product design work by Vishnu R Prem — consumer audio, construction digital twins, learning and logistics.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        scene="Index"
        label="Selected product design work"
        lines={[
          <>The work,</>,
          <>
            <em className="t-serif">frame</em> by frame.
          </>,
        ]}
        lead="Four features from consumer, enterprise and spatial products — and an archive of earlier studies."
      />
      <NowShowing />
      <section className={styles.archive} data-surface="ivory" aria-labelledby="archive-title">
        <div className="container">
          <h2 id="archive-title" className="t-mono">
            Archive — earlier studies
          </h2>
          <ul>
            {archiveWork.map((w) => (
              <li key={w.title}>
                <a href={w.href} target="_blank" rel="noopener noreferrer">
                  <span className={styles.name}>{w.title}</span>
                  <span className={styles.note}>{w.note}</span>
                  <span className="t-mono" aria-hidden="true">
                    ↗
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
