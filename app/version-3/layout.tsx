import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { V3BootGate } from "./components/v3-boot-gate";
import { buildV3PrePaintBootScript } from "./lib/v3-boot-preloader";
import "./v3.css";

const V3_PRE_PAINT_BOOT_SCRIPT = buildV3PrePaintBootScript();

const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/Satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Satoshi-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thanh Vinh · Creative Frontend & AI Web Engineer",
  description:
    "Interactive portfolio of Nguyen Thanh Vinh — Frontend & UI Engineer crafting WebGL experiences, healthcare platforms, and AI-enhanced products.",
};

export default function Version3Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${satoshi.variable} ${jetbrainsMono.variable} v3-root min-h-screen bg-[#040306] text-[#EDECF1] antialiased selection:bg-[#B4A1FB] selection:text-[#040306]`}
    >
      <V3BootGate scriptContent={V3_PRE_PAINT_BOOT_SCRIPT} />
      {children}
    </div>
  );
}
