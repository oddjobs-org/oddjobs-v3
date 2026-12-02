import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import RegisterSW from "@/components/RegisterSW";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "OddJobs — CONNECT. WORK. EARN.",
  description:
    "Hyperlocal job marketplace for Iligan City, launching at MSU-IIT. Find nearby work or hire locally.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "OddJobs",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

// Next.js requires viewport/themeColor as a separate export (not in `metadata`).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071B33",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${montserrat.variable}`}
    >
      <body className="antialiased bg-[#08080a] text-zinc-100 min-h-screen">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
