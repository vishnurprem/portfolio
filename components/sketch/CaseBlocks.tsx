import Image from "next/image";
import type { Block, Figure } from "@/content/types";
import s from "./pages.module.css";
import { LottieGrid } from "./LottieGrid";
import l from "./lottie.module.css";
import { CodeTrio, EvidenceStrip, Flow, Measures, Note, StatusList, ThresholdCurve, Tools } from "./CaseExtras";
import { Clips, DriveVideo, YouTubeGallery, ZoomImage } from "./MediaClient";
import { AudioDemo } from "./AudioDemo";

export function Fig({ f, wide = false }: { f: Figure; wide?: boolean }) {
  return (
    <figure className={`${s.figure} ${wide ? s.figureWide : ""}`} data-reveal>
      <ZoomImage f={f} sizes="(max-width: 1000px) 92vw, 64rem" />
      {f.caption && <figcaption>{f.caption}</figcaption>}
    </figure>
  );
}

type Proto = { src: string; title: string; caption: string; height: number };

/** An interactive prototype in an iframe, with a browser-style bar and a full-screen link. */
function ProtoFrame({ src, title, caption, height }: Proto) {
  return (
    <figure className={s.proto} data-reveal>
      <div className={s.protoBar}>
        <span className={s.protoDots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.protoLabel}>live prototype</span>
        <a href={src} target="_blank" rel="noreferrer" className={s.protoOpen}>
          Open full screen <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <iframe src={src} title={title} loading="lazy" style={{ height }} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function RenderBlock({ b }: { b: Block }) {
  switch (b.type) {
    case "p":
      return (
        <p className={s.para} data-reveal>
          {b.text}
        </p>
      );
    case "list":
      return (
        <ul className={s.bullets} data-reveal>
          {b.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ul className={s.steps}>
          {b.items.map((it, i) => (
            <li key={it.title} data-reveal style={{ ["--i" as string]: i }}>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ul>
      );
    case "quote":
      return (
        <blockquote className={s.quote} data-reveal>
          <p>“{b.text}”</p>
          <footer>— {b.by}</footer>
        </blockquote>
      );
    case "figure":
      return <Fig f={b.figure} wide />;
    case "figures":
      return (
        <div className={s.figurePairWrap}>
          <div className={s.figurePair}>
            {b.figures.map((f) => (
              <Fig key={f.src} f={f} />
            ))}
          </div>
        </div>
      );
    case "phones":
      return (
        <ul className={s.phones}>
          {b.figures.map((f, i) => (
            <li key={f.src} data-reveal style={{ ["--i" as string]: i }}>
              <figure>
                <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes="(max-width: 640px) 45vw, 15rem" />
                {f.caption && <figcaption>{f.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      );
    case "protoRow":
      return (
        <div className={s.protoRow}>
          {b.items.map((p) => (
            <ProtoFrame key={p.src} {...p} />
          ))}
        </div>
      );
    case "prototype":
      return <ProtoFrame {...b} />;
    case "video":
      return (
        <figure className={l.video} data-reveal>
          <video src={b.src} poster={b.poster} width={b.w} height={b.h} autoPlay muted loop playsInline controls preload="metadata" aria-label={b.label} />
          <figcaption>{b.label}</figcaption>
        </figure>
      );
    case "lottie":
      return <LottieGrid items={b.items} />;
    case "decision":
      return (
        <dl className={s.decision} data-reveal>
          <dt>The situation</dt>
          <dd>{b.situation}</dd>
          <dt>Options on the table</dt>
          <dd>
            <ol>
              {b.options.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ol>
          </dd>
          <dt>What I did</dt>
          <dd>{b.decision}</dd>
          <dt>Why</dt>
          <dd>{b.why}</dd>
        </dl>
      );
    case "evidence":
      return <EvidenceStrip items={b.items} caption={b.caption} />;
    case "status":
      return <StatusList {...b} />;
    case "flow":
      return <Flow {...b} />;
    case "note":
      return <Note {...b} />;
    case "code":
      return <CodeTrio {...b} />;
    case "tools":
      return <Tools {...b} />;
    case "measures":
      return <Measures {...b} />;
    case "threshold":
      return <ThresholdCurve />;
    case "clips":
      return <Clips {...b} />;
    case "drive":
      return <DriveVideo {...b} />;
    case "youtube":
      return <YouTubeGallery {...b} />;
    case "audioDemo":
      return <AudioDemo />;
  }
}
