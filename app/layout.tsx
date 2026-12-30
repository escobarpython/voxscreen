import type { Metadata, Viewport } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";

const sans = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], variable: "--font-source-serif", display: "swap", axes: ["opsz"] });

export const viewport: Viewport = { themeColor: "#F4EFE3" };

export const metadata: Metadata = {
  title: "VoxScreen — Cognitive screening from one minute of speech",
  description: "Describe a picture out loud and see whether a fuller memory check may be worth it. A screening aid, not a diagnosis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-font-scale="large" className={`${sans.variable} ${serif.variable}`}><body><I18nProvider>{children}</I18nProvider></body></html>;
}
