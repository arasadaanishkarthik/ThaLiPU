import type { Metadata, Viewport } from "next";
import { withBasePath } from "@/lib/paths";
import "./globals.css";

const fontFaceCss = `
@font-face {
  font-family: "Optitimes";
  src: url("${withBasePath("/fonts/optitimes/OPTITimes-Roman.otf")}") format("opentype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Sloop";
  src: url("${withBasePath("/fonts/sloop/Sloop-ScriptThree.ttf")}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
`;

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
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
      </head>
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
