"use client";

import { useEffect } from "react";

// Lo que lleva el brillo. Para agregar otro elemento basta con ponerle la clase "glow"
const GLOW_SELECTOR = ".glow, .btn, .input";

// React marks every element it has hydrated with a "__reactFiber$…" key.
// Elements still waiting to hydrate (for example the navbar while the page streams in)
// must not get inline styles, or React finds an extra style attribute and reports a hydration error
function isHydrated(element: HTMLElement) {
  return Object.keys(element).some((key) => key.startsWith("__reactFiber$"));
}

// Se monta una sola vez en el layout: guarda la posición del cursor en cada elemento
// con brillo que esté debajo de él, y globals.css dibuja el brillo con esos valores
export default function CursorGlow() {
  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      let element = (event.target as Element | null)?.closest<HTMLElement>(GLOW_SELECTOR);

      while (element) {
        if (isHydrated(element)) {
          const box = element.getBoundingClientRect();
          element.style.setProperty("--glow-x", `${event.clientX - box.left}px`);
          element.style.setProperty("--glow-y", `${event.clientY - box.top}px`);
        }
        element = element.parentElement?.closest<HTMLElement>(GLOW_SELECTOR);
      }
    }

    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => document.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return null;
}
