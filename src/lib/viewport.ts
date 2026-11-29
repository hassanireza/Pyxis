import { useSyncExternalStore } from "react";

const KEYBOARD_THRESHOLD = 120;

let keyboardOpen = false;
let frame = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function update() {
  const vv = window.visualViewport;
  const height = vv?.height ?? window.innerHeight;
  const top = vv?.offsetTop ?? 0;
  const root = document.documentElement;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const open = coarse && window.innerHeight - height > KEYBOARD_THRESHOLD;
  // Only follow the visual viewport while the keyboard is up. In an iOS home screen app the visual
  // viewport is shorter than the screen even with no keyboard, which left a dead strip under the
  // bottom bar. With the keyboard closed the shell simply fills the whole screen.
  root.style.setProperty("--vv-h", open ? `${Math.round(height)}px` : "100%");
  root.style.setProperty("--vv-top", open ? `${Math.round(top)}px` : "0px");
  root.dataset.keyboard = open ? "open" : "closed";
  // iOS scrolls the page to reveal the caret. The shell is pinned to the visual viewport, so undo that.
  if (open && (window.scrollY !== 0 || window.scrollX !== 0)) window.scrollTo(0, 0);
  if (open !== keyboardOpen) {
    keyboardOpen = open;
    emit();
  }
}

/**
 * Tracks the visual viewport so the layout always fits the visible area, which shrinks when the on screen
 * keyboard opens. Publishes --vv-h and --vv-top on the root element and a data-keyboard attribute.
 */
export function startViewport(): void {
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  window.addEventListener("resize", schedule);
  window.addEventListener("orientationchange", schedule);
  window.visualViewport?.addEventListener("resize", schedule);
  window.visualViewport?.addEventListener("scroll", schedule);
  update();
}

export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => keyboardOpen,
    () => false
  );
}
