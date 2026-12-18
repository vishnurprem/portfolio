import Link from "next/link";
import s from "./story-mode.module.css";

/**
 * Entry to the life story (the arcade portal at /aboutv2).
 * Hover or focus: the pixel player runs and portal rings ripple out around it.
 * Reduced motion keeps it still.
 */
export function StoryModeLink({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <Link href="/aboutv2" className={s.story} data-size={size} aria-label="Play Story Mode: my life story as a scroll-through game">
      <span className={s.portal} aria-hidden="true">
        <span className={s.rings}>
          <b />
          <b />
          <b />
        </span>
        <span className={s.sprite}>
          <i />
        </span>
      </span>
      <span className={s.text}>
        <span className={s.label}>Story Mode</span>
      </span>
    </Link>
  );
}
