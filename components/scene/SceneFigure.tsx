"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Props = { children: ReactNode; label: string; openText: string; openLabel: string; closeLabel: string; tools?: ReactNode };

const drawingIn = (box: HTMLElement | null) => box?.querySelector<SVGSVGElement>("svg.scene");
const pause = (box: HTMLElement | null, stop: boolean) => {
  const svg = drawingIn(box);
  if (svg) svg.dataset.paused = String(stop);
};

export default function SceneFigure({ children, label, openText, openLabel, closeLabel, tools }: Props) {
  const figure = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = figure.current;
    if (!box) return;
    const view = new IntersectionObserver(([entry]) => pause(box, !entry.isIntersecting), { rootMargin: "64px" });
    view.observe(box);
    return () => view.disconnect();
  }, []);

  const open = () => {
    const svg = drawingIn(figure.current);
    const box = frame.current;
    if (!svg || !box) return;
    pause(figure.current, false);
    box.innerHTML = svg.outerHTML.replaceAll("vx-", "vz-"); // a second copy needs its own gradient ids
    pause(figure.current, true);
    dialog.current?.showModal();
    box.scrollLeft = box.scrollWidth * 0.2; // on a phone, start on the children
  };
  const closed = () => {
    frame.current?.replaceChildren();
    pause(figure.current, false);
  };

  return (
    <>
      <figure ref={figure} className="scene-frame" role="img" aria-label={label}>
        {children}
      </figure>
      {/* Under the picture, never on it: every part of the scene has to stay visible. */}
      <div className="scene-tools">
        <button type="button" className="button outline compact scene-enlarge" onClick={open} aria-haspopup="dialog" aria-label={openLabel}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5"/><path d="M3 3l7 7m11-7-7 7m7 11-7-7m-11 7 7-7"/></svg>
          {openText}
        </button>
        {tools}
      </div>
      <dialog ref={dialog} className="scene-zoom" aria-label={label} onClose={closed}>
        <div ref={frame} className="frame" />
        <form method="dialog">
          <button>{closeLabel}</button>
        </form>
      </dialog>
    </>
  );
}
