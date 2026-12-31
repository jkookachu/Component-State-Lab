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
  description: "Every state of a UI component, side by side.",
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
