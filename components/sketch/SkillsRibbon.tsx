import s from "./skills-ribbon.module.css";

const SKILLS = ["Product strategy", "AI product design", "Prototyping in code", "Design systems", "Design leadership"];

export function SkillsRibbon() {
  return (
    <section className={s.ribbon} aria-label="Skills">
      <div className={s.header}>
        <span className={s.label}>what I bring to the table</span>
      </div>
      <ul className={s.accessibleList}>{SKILLS.map(skill => <li key={skill}>{skill}</li>)}</ul>
      <div className={s.visual} aria-hidden="true">
        {[false, true].map(outline => (
          <div className={s.lane} data-outline={outline} key={String(outline)}>
            <div className={s.track}>
              {[0, 1].map(copy => (
                <div className={s.group} key={copy}>
                  {(outline ? [...SKILLS.slice(2), ...SKILLS.slice(0, 2)] : SKILLS).map(skill => (
                    <span className={s.item} key={skill}><span>{skill}</span><span className={s.star}>✳</span></span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
