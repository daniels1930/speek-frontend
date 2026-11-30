"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `onFrame` with the element's box once per animation frame while the page scrolls or resizes.
 * Used for parallax and scroll reveals. It does nothing when the person asks for less motion
 */
export function useScrollFrame<T extends HTMLElement>(onFrame: (box: DOMRect, element: T) => void): RefObject<T | null> {
  const ref = useRef<T>(null);
  const callback = useRef(onFrame);

  useEffect(() => {
    callback.current = onFrame;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      callback.current(element.getBoundingClientRect(), element);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return ref;
}

/** Distance in px between the element's centre and the viewport's centre (positive = below the centre) */
export function offsetFromCentre(box: DOMRect) {
  return box.top + box.height / 2 - window.innerHeight / 2;
}
