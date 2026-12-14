import { ImageResponse } from "next/og";

export const alt = "Vishnu R Prem — Product Designer from Kerala, India. 12+ years in UX.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card: light paper, black type, the yellow accent. */
export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "70px 80px", background: "#fdfdfb", color: "#0b0b0b", fontFamily: "serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, letterSpacing: 4, fontFamily: "sans-serif" }}>
          <span>VISHNURPREM.COM</span>
          <span>KERALA, INDIA</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, lineHeight: 1 }}>Vishnu R Prem</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 52 }}>
            <span style={{ background: "#ffd43b", padding: "4px 16px" }}>Product Designer</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, fontFamily: "sans-serif", color: "#444" }}>
          12+ years in UX · case studies, UI, motion and branding
        </div>
      </div>
    ),
    size,
  );
}
