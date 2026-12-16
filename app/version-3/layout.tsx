import type { Metadata } from "next";
import { DM_Mono, Space_Grotesk } from "next/font/google";
import "./v3.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thanh Vinh · Frontend Developer & UI Engineer",
  description:
    "Dark editorial portfolio of Nguyen Thanh Vinh — Frontend Developer crafting fast, scalable web applications with React, Next.js, Angular, and TypeScript.",
};

export default function Version3Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${spaceGrotesk.variable} ${dmMono.variable} v3-root min-h-screen bg-[#0b0a0e] text-[#f5f4f8] antialiased selection:bg-[#d4ff47] selection:text-[#0b0a0e]`}
    >
      {children}
    </div>
  );
}
