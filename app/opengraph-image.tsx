import { ImageResponse } from "next/og";

export const alt = "Vishnu R Prem — Product Designer. The Next Frame.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#141512",
          color: "#F2EFE6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3, color: "#A3A297" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 12, height: 12, borderRadius: 12, background: "#D94A38" }} />
            THE NEXT FRAME
          </span>
          <span>KERALA, INDIA</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, lineHeight: 0.92, letterSpacing: -5, fontWeight: 600 }}>Vishnu R Prem</div>
          <div style={{ fontSize: 44, marginTop: 24, color: "#D7FE42" }}>Product designer with a filmmaker&apos;s perspective.</div>
        </div>
      </div>
    ),
    size,
  );
}
