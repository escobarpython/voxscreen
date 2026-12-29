import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";

const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", preload: false, display: "swap" });

export const metadata: Metadata = {
  title: "VoxScreen — Indicative Vocal Screening",
  description: "A research experience that maps the rhythm of speech in up to one minute. This is not a diagnosis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-font-scale="large" className={`${serif.variable} ${sans.variable} ${mono.variable}`}><body><I18nProvider>{children}</I18nProvider></body></html>;
}
