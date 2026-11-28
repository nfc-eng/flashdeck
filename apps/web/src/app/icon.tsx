import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#17211c",
        color: "#f6f6f3",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 180,
      }}
    >
      Fd
    </div>,
    size,
  );
}
