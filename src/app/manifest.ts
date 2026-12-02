import type { MetadataRoute } from "next";

/**
 * PWA web app manifest — served by Next.js at /manifest.webmanifest.
 *
 * Icon sizes below were measured with `file`/`identify` on the actual
 * generated assets (public/icon-*.png), never guessed.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "OddJobs — CONNECT. WORK. EARN.",
    short_name: "OddJobs",
    description:
      "Hyperlocal job marketplace for Iligan City, launching at MSU-IIT. Find nearby work or hire locally.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#071B33",
    theme_color: "#071B33",
    categories: ["business", "lifestyle", "education"],
    icons: [
      // Regular ("any") icons — used for the app tile / shortcut.
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Maskable icons — required by Chrome's installability criteria.
      // The brand mark sits at 76% scale so it survives the adaptive mask crop.
      {
        src: "/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
