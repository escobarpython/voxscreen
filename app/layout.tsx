import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";

const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "VoxScreen — Indicative Vocal Screening",
  description: "A research experience that maps the rhythm of speech in up to one minute. This is not a diagnosis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-font-scale="large" className={sans.variable}><body><I18nProvider>{children}</I18nProvider></body></html>;
}
