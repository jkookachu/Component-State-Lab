import type { Metadata } from "next";
import { Hanken_Grotesk, Urbanist } from "next/font/google";
import type { ReactNode } from "react";
import "@/lib/tokens/tokens.css";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: "Component State Lab",
  description:
    "Every state of a UI component, side by side.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${urbanist.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}
