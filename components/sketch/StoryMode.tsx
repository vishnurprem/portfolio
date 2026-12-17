import Link from "next/link";
import s from "./story-mode.module.css";

/**
 * Entry to the life story (the arcade portal at /aboutv2).
 * Hover or focus wakes the little pixel player; reduced motion keeps it still.
 */
export function StoryModeLink({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <Link href="/aboutv2" className={s.story} data-size={size} aria-label="Play Story Mode: my life story as a scroll-through game">
      <span className={s.sprite} aria-hidden="true">
        <i />
      </span>
      <span className={s.text}>
        <span className={s.label}>Story Mode</span>
        <span className={s.sub} aria-hidden="true">
          press start <span className={s.caret}>▶</span>
        </span>
      </span>
    </Link>
  );
}
