import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flashdeck",
    short_name: "Flashdeck",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfdfd",
    theme_color: "#0b0b0b",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
