import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Candor: an honest coach for founders",
    short_name: "Candor",
    description: "Weekly check-ins with an AI coach that remembers your commitments and refuses to flatter.",
    start_url: "/",
    display: "standalone",
    background_color: "#e6eedc",
    theme_color: "#1c2a22",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
