import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { MaskedLines } from "@/components/motion/MaskedLines";
import styles from "./PageHeader.module.css";

/** Opening frame for inner pages: slate row, oversized title, optional lead. */
export function PageHeader({
  scene,
  label,
  lines,
  lead,
  surface = "ivory",
  children,
}: {
  scene: string;
  label: string;
  lines: ReactNode[];
  lead?: ReactNode;
  surface?: "ivory" | "black" | "forest";
  children?: ReactNode;
}) {
  return (
    <header className={styles.root} data-surface={surface}>
      <div className="container">
        <p className={`t-mono ${styles.slate}`}>
          <span>{scene}</span>
          <span>{label}</span>
        </p>
        <Reveal as="h1" className={`t-display ${styles.title}`}>
          <MaskedLines lines={lines} />
        </Reveal>
        {lead && <p className={`t-lead ${styles.lead}`}>{lead}</p>}
        {children}
      </div>
    </header>
  );
}
