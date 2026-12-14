import s from "./skills-ribbon.module.css";

const SKILLS = ["Product strategy", "AI product design", "Prototyping in code", "Gamification", "Design systems", "Design leadership"];

export function SkillsRibbon() {
  return (
    <section className={s.ribbon} aria-label="Skills">
      <ul className={s.accessibleList}>{SKILLS.map(skill => <li key={skill}>{skill}</li>)}</ul>
      <div className={s.visual} aria-hidden="true">
        {[false, true].map(outline => (
          <div className={s.lane} data-outline={outline} key={String(outline)}>
            <div className={s.track}>
              {[0, 1].map(copy => (
                <div className={s.group} key={copy}>
                  {(outline ? [...SKILLS.slice(2), ...SKILLS.slice(0, 2)] : SKILLS).map(skill => (
                    <span className={s.item} key={skill}><span>{skill}</span><svg className={s.star} viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg></span>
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
