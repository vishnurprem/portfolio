import Link from "next/link";
import { projectGroups } from "@/content/sketch";
import s from "./pages.module.css";

/** The smaller projects, grouped. Every item opens its own page on this site. */
export function MoreWorkList() {
  return (
    <div className={s.moreGrid}>
      {projectGroups.map((g) => (
        <div key={g.group} data-reveal>
          <h3 className={s.moreGroup}>{g.group}</h3>
          <ul className={s.moreList}>
            {g.items.map((it) => (
              <li key={it.slug}>
                <Link href={`/sketch/work/more/${it.slug}`}>
                  <span className={s.moreTitle}>{it.title}</span>
                  <span className={s.moreNote}>{it.note}</span>
                  <span className={s.moreArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
