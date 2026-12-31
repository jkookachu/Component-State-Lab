import type { Metadata } from "next";
import {
  Hanken_Grotesk,
  IBM_Plex_Sans,
  Nunito,
  Public_Sans,
  Urbanist,
} from "next/font/google";
import type { ReactNode } from "react";
import { restoreScript } from "@/lib/url-state/restore-script";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

// Only a visitor who picks one of these needs it, so they are not preloaded.
const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public",
  preload: false,
});
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  preload: false,
});
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex",
  preload: false,
});

const fontVariables = [urbanist, hanken, publicSans, nunito, plex]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "Component State Lab",
  description:
    "See every state of a Button, Text Field, Combobox, and File Upload side by side. Change the design tokens, try each component, and copy the code.",
  // The image is app/opengraph-image.png. Next adds its address and size.
  openGraph: { type: "website", siteName: "Component State Lab" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script below may add an attribute before React starts.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
