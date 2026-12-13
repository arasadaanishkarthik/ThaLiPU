import type { Metadata, Viewport } from "next";
import "./globals.css";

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
      <body className="min-h-dvh bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
