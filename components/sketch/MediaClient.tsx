"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Block, Figure } from "@/content/types";
import c from "./case.module.css";

type B<T extends Block["type"]> = Extract<Block, { type: T }>;

/**
 * A native <dialog>: focus moves inside, Escape closes, the backdrop click closes,
 * and focus returns to the control that opened it.
 */
function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const show = useCallback((from: HTMLElement) => {
    opener.current = from;
    setOpen(true);
  }, []);
  const close = useCallback(() => ref.current?.close(), []);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    const onClose = () => {
      setOpen(false);
      opener.current?.focus();
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, [open]);
  const onBackdrop = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === ref.current) close();
  };
  return { ref, open, show, close, onBackdrop };
}

function Dialog({ d, label, children }: { d: ReturnType<typeof useDialog>; label: string; children: ReactNode }) {
  return (
    <dialog ref={d.ref} className={c.dialog} aria-label={label} onClick={d.onBackdrop} data-no-parallax>
      <div className={c.dialogBar}>
        <p>{label}</p>
        <button type="button" className={c.dialogClose} onClick={d.close} autoFocus>
          Close <span aria-hidden="true">✕</span>
        </button>
      </div>
      {/* children mount only while open, so video stops when the dialog closes */}
      <div className={c.dialogBody}>{d.open ? children : null}</div>
    </dialog>
  );
}

/** An image that opens at full size in an accessible dialog. */
export function ZoomImage({ f, sizes }: { f: Figure; sizes: string }) {
  const d = useDialog();
  return (
    <>
      <button type="button" className={c.zoomBtn} onClick={(e) => d.show(e.currentTarget)} aria-label={`Enlarge image: ${f.alt}`}>
        {f.label && <span className={`${c.kind} ${c.figLabel}`}>{f.label}</span>}
        <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes={sizes} />
        <span className={c.zoomHint} aria-hidden="true">
          ⤢ Enlarge
        </span>
      </button>
      <Dialog d={d} label={f.caption || f.alt}>
        <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes="96vw" quality={90} />
      </Dialog>
    </>
  );
}

/** Ad previews: nothing plays until pressed, and starting one pauses the others. */
export function Clips({ caption, items }: B<"clips">) {
  const box = useRef<HTMLUListElement>(null);
  const onPlay = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    box.current?.querySelectorAll("video").forEach((v) => {
      if (v !== e.currentTarget) v.pause();
    });
  };
  return (
    <figure className={c.clips} data-reveal data-wide>
      <ul className={c.clipGrid} ref={box}>
        {items.map((it) => (
          <li key={it.src}>
            <video src={it.src} poster={it.poster} width={it.w} height={it.h} controls playsInline preload="none" onPlay={onPlay} aria-label={`${it.title}, ad preview`} />
            <p className={c.clipTitle}>{it.title}</p>
            <p className={c.clipNote}>{it.note}</p>
          </li>
        ))}
      </ul>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A Google Drive video: a poster button until pressed, then the Drive player. */
export function DriveVideo({ fileId, title, duration, poster }: B<"drive">) {
  const [on, setOn] = useState(false);
  const href = `https://drive.google.com/file/d/${fileId}/view`;
  return (
    <figure className={c.videoBlock} data-reveal data-wide>
      {on ? (
        <div className={c.frame}>
          <iframe src={`https://drive.google.com/file/d/${fileId}/preview`} title={title} allow="autoplay; fullscreen" allowFullScreen />
        </div>
      ) : (
        <button type="button" className={c.poster} onClick={() => setOn(true)} aria-label={`Play ${title}, ${duration}. Loads the Google Drive player.`}>
          <Image src={poster} alt="" fill sizes="(max-width: 1000px) 92vw, 60rem" />
          <span className={c.play} aria-hidden="true">
            ▶
          </span>
          <span className={c.posterMeta} aria-hidden="true">
            <span>{title}</span>
            <span>{duration}</span>
          </span>
        </button>
      )}
      <figcaption>
        <span>Recorded walkthrough · {duration} · hosted on Google Drive</span>
        <a href={href} target="_blank" rel="noreferrer">
          Open on Google Drive <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}

/** YouTube work in a grid; each opens in a dialog, and closing it unmounts the player. */
export function YouTubeGallery({ items }: B<"youtube">) {
  const d = useDialog();
  const [cur, setCur] = useState<(typeof items)[number] | null>(null);
  return (
    <>
      <ul className={c.yt} data-wide>
        {items.map((it) => (
          <li key={it.id} data-reveal>
            <button
              type="button"
              className={c.poster}
              onClick={(e) => {
                setCur(it);
                d.show(e.currentTarget);
              }}
              aria-label={`Play ${it.title}. Opens a video player.`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${it.id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} />
              <span className={c.play} aria-hidden="true">
                ▶
              </span>
            </button>
            <span className={c.kind + " " + c.ytKind}>{it.kind}</span>
            <p className={c.ytTitle}>{it.title}</p>
            <p className={c.ytCaption}>{it.caption}</p>
          </li>
        ))}
      </ul>
      <Dialog d={d} label={cur ? `${cur.title}, ${cur.kind}` : "Video"}>
        {cur && (
          <div className={c.dialogVideo}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${cur.id}?rel=0&modestbranding=1`}
              title={cur.title}
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        )}
      </Dialog>
    </>
  );
}
