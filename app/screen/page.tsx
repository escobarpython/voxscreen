import { Suspense } from "react";
import ScreenView from "@/components/ScreenView";

export default function ScreenPage() {
  return <Suspense fallback={<main className="container screen-main">Loading VoxScreen…</main>}><ScreenView /></Suspense>;
}
