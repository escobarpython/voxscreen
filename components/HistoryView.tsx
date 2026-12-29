"use client";
import { HISTORY_PAGE } from "@/lib/copy";
import HistoryPanel from "./HistoryPanel";
import { useI18n } from "./I18nProvider";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

export default function HistoryView() {
  const { lang } = useI18n();
  const c = HISTORY_PAGE[lang];
  return (
    <>
      <SiteHeader />
      <main className="container page-main">
        <div className="page-title">
          <h1>{c.title}</h1>
          <p className="lede">{c.body}</p>
        </div>
        <div className="sheet pad">
          <HistoryPanel />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
