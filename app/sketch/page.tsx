import { readFileSync } from "node:fs";
import path from "node:path";
import { SketchHome } from "@/components/sketch/SketchHome";

/** The script logo is inlined so its strokes can be drawn in pencil. */
function readLogo() {
  const raw = readFileSync(path.join(process.cwd(), "public/images/brand/logo-script.svg"), "utf8");
  return raw.replace(/\s(width|height)="[^"]*"/, "").replace(/\s(width|height)="[^"]*"/, "");
}

export default function SketchPage() {
  return <SketchHome logoSvg={readLogo()} />;
}
