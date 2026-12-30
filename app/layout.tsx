import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
});

export const metadata: Metadata = {
  title: "Component State Lab",
  description:
    "Every state of a UI component, side by side. Change a token and watch each state update.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={urbanist.variable}>
      <body>{children}</body>
    </html>
  );
}
