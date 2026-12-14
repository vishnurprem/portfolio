"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Page transition: each route fades in as it mounts (a template remounts on navigation).
 * Opacity only, so fixed children (intro, badge, game) keep the viewport as their frame.
 */
export default function SketchTemplate({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
