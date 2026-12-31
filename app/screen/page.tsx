import { Suspense } from "react";
import PageMeta from "@/components/PageMeta";
import ScreenView from "@/components/ScreenView";

export default function ScreenPage() {
  return <><PageMeta page="screen" /><Suspense fallback={<main className="container screen-main">Loading VoxScreen…</main>}><ScreenView /></Suspense></>;
}
