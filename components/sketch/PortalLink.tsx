"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Any click on a link to /aboutv2 plays a portal warp before navigating. */
export function PortalShift() {
  const router = useRouter();
  useEffect(() => {
    router.prefetch("/aboutv2");
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.getAttribute("href") !== "/aboutv2") return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      const r = a.getBoundingClientRect();
      const o = document.createElement("div");
      o.className = "portal-shift";
      o.style.setProperty("--x", `${r.left + r.width / 2}px`);
      o.style.setProperty("--y", `${r.top + r.height / 2}px`);
      o.innerHTML = '<i></i><i></i><i></i><b>LOADING STORY MODE</b>';
      document.body.appendChild(o);
      document.documentElement.classList.add("portal-out");
      sessionStorage.setItem("portal-in", "1");
      setTimeout(() => router.push("/aboutv2"), 950);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);
  return null;
}

/** On STORY MODE: if we came through the portal, open out of it. */
export function PortalArrive() {
  useEffect(() => {
    document.documentElement.classList.remove("portal-out");
    document.querySelectorAll(".portal-shift").forEach((n) => n.remove());
    if (sessionStorage.getItem("portal-in") !== "1") return;
    // land on the Time Machine, always at the start of the story
    history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
    sessionStorage.removeItem("portal-in");
    const o = document.createElement("div");
    o.className = "portal-arrive";
    document.body.appendChild(o);
    setTimeout(() => o.remove(), 1100);
  }, []);
  return null;
}
