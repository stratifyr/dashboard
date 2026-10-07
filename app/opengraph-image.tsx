import { ImageResponse } from "next/og";

export const alt = "Stratifyr";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#09090b",
        color: "#fafafa",
        fontSize: 72,
        fontWeight: 700,
      }}
    >
      Stratifyr
      <div style={{ fontSize: 28, fontWeight: 400, marginTop: 16 }}>
        Build with logic not luck!
      </div>
    </div>,
    size,
  );
}
