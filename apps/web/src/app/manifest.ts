import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flashdeck",
    short_name: "Flashdeck",
    start_url: "/",
    display: "standalone",
    background_color: "#e3e6e1",
    theme_color: "#17211c",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
