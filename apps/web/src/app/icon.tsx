import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

// Ink square and a paper F. The image response cannot read CSS variables.
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0b0b0b",
        color: "#fdfdfd",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 280,
        fontWeight: 700,
      }}
    >
      F
    </div>,
    size,
  );
}
