import type { Metadata } from "next";
import { DM_Mono, Sora } from "next/font/google";
import "./v2.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thanh Vinh — Frontend Developer | Interactive 3D Portfolio",
  description:
    "Interactive 3D architectural walkthrough portfolio of Nguyen Thanh Vinh — Frontend Developer specializing in React, Next.js, Angular, and TypeScript.",
};

export default function Version2Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${sora.variable} ${dmMono.variable} v2-root min-h-screen bg-[#070912] text-white antialiased selection:bg-[#e8b482]/30 selection:text-white`}
    >
      {children}
    </div>
  );
}
