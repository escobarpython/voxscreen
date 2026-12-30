import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";

const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "VoxScreen — Cognitive screening from one minute of speech",
  description: "Describe a picture out loud and see whether a fuller memory check may be worth it. A screening aid, not a diagnosis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-font-scale="large" className={sans.variable}><body><I18nProvider>{children}</I18nProvider></body></html>;
}
