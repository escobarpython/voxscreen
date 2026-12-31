"use client";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const KEY = "voxscreen-motion",
  EVENT = "voxscreen-motion-changed",
  QUERY = "(prefers-reduced-motion: reduce)";
const allowed = () => document.documentElement.dataset.motion !== "off" && !matchMedia(QUERY).matches;
const subscribe = (notify: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener("change", notify);
  window.addEventListener(EVENT, notify);
  return () => {
    query.removeEventListener("change", notify);
    window.removeEventListener(EVENT, notify);
  };
};

/** True when ambient motion may run. The server renders the still version unless `onServer` says otherwise. */
export const useMotionAllowed = (onServer = false) => useSyncExternalStore(subscribe, allowed, () => onServer);

export function setMotion(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {}
  if (on) delete document.documentElement.dataset.motion;
  else document.documentElement.dataset.motion = "off";
  window.dispatchEvent(new Event(EVENT));
}

export interface Drawer {
  /** Read the canvas box, set the backing size (DPR capped at 2) and rebuild anything that depends on width. */
  resize(): void;
  /** `time` and `dt` in seconds. Called with dt = 0 for a still frame. */
  frame(time: number, dt: number): void;
}

/** Runs a drawer only while it is on screen, the tab is visible and motion is allowed.
 *  In every other case it paints one still frame, so the picture is never blank. */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  create: (canvas: HTMLCanvasElement) => Drawer,
  stillTime = 4,
) {
  const moving = useMotionAllowed();
  const createRef = useRef(create);
  useEffect(() => {
    createRef.current = create;
  });
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const drawer = createRef.current(canvas);
    let raf = 0,
      last = 0,
      time = 0,
      inView = false;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      drawer.frame(time, dt);
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = moving && inView && !document.hidden;
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
      if (!run) {
        cancelAnimationFrame(raf);
        raf = 0;
        drawer.frame(moving ? time : stillTime, 0);
      }
    };
    const sizes = new ResizeObserver(() => {
      drawer.resize();
      if (!raf) drawer.frame(moving ? time : stillTime, 0);
    });
    const views = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { rootMargin: "64px" },
    );
    sizes.observe(canvas);
    views.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      views.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [canvasRef, moving, stillTime]);
}
