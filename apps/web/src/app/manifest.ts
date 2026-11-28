import type { MetadataRoute } from "next";

// Installed chrome cannot read the CSS variables, so these repeat globals.css.
export const themePaper = "#fdfdfd";
export const themeInk = "#0b0b0b";
export const themeDarkPaper = "#0f0f0f";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Flashdeck",
    short_name: "Flashdeck",
    start_url: "/",
    display: "standalone",
    background_color: themePaper,
    theme_color: themePaper,
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
