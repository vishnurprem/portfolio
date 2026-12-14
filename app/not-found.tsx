import Link from "next/link";
import s from "@/components/sketch/pages.module.css";

export default function NotFound() {
  return (
    <section className={s.pageHead} style={{ minHeight: "60vh" }}>
      <div>
        <h1>This page wandered off.</h1>
        <p>The link may be old, or the page has moved. The work is still all here.</p>
        <p style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <Link href="/" className={s.btn}>Back home</Link>
          <Link href="/work" className={s.btnGhost}>See the work</Link>
        </p>
      </div>
    </section>
  );
}
