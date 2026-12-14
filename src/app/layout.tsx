import type { Metadata, Viewport } from "next";
import { withBasePath } from "@/lib/paths";
import "./globals.css";

const fontFaceCss = `
@font-face {
  font-family: "Optitimes";
  src: url("${withBasePath("/fonts/optitimes/OPTITimes-Roman.woff2")}") format("woff2"),
    url("${withBasePath("/fonts/optitimes/OPTITimes-Roman.otf")}") format("opentype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Sloop";
  src: url("${withBasePath("/fonts/sloop/Sloop-ScriptThree.woff2")}") format("woff2"),
    url("${withBasePath("/fonts/sloop/Sloop-ScriptThree.ttf")}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
`;

// Vercel Web Analytics: only on Vercel deployments (GitHub Pages has no /_vercel route).
const isVercel = Boolean(process.env.VERCEL);
const vercelAnalyticsQueue =
  "window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };";

export const metadata: Metadata = {
  title: {
    default: "ThaLiPU — LPU Hostel Mess Menu",
    template: "%s · ThaLiPU",
  },
  description: "Check today's breakfast, lunch, snacks and dinner for every LPU hostel mess.",
  openGraph: {
    title: "ThaLiPU — LPU Hostel Mess Menu",
    description: "Check today's breakfast, lunch, snacks and dinner for every LPU hostel mess.",
  },
};

export const viewport: Viewport = {
  themeColor: "#F5EFE6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href={withBasePath("/fonts/optitimes/OPTITimes-Roman.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={withBasePath("/fonts/sloop/Sloop-ScriptThree.woff2")} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
        {isVercel && (
          <>
            <script dangerouslySetInnerHTML={{ __html: vercelAnalyticsQueue }} />
            <script defer src="/_vercel/insights/script.js" />
          </>
        )}
      </head>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
