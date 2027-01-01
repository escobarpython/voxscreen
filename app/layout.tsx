import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";
import { META } from "@/lib/copy";

const sans = Atkinson_Hyperlegible_Next({ subsets: ["latin", "latin-ext"], variable: "--font-atkinson", display: "swap", adjustFontFallback: false });

export const viewport: Viewport = { themeColor: "#FBFCFA" };

// The tab title and description follow the chosen language, so each page renders them through PageMeta.
export const metadata: Metadata = {
  metadataBase: new URL("https://voxscreen.sterra.dev"),
  openGraph: { title: META.en.home[0], description: META.en.home[1] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-font-scale="normal" className={sans.variable}><body><I18nProvider>{children}</I18nProvider></body></html>;
}
