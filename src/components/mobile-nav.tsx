"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Compass, Menu, Newspaper, ShoppingBag, UsersRound, Warehouse, X, type LucideIcon } from "lucide-react";
import type { NavLink } from "./navBar";

// Ícono de cada enlace principal (si llega uno nuevo, sale sin ícono)
const ICONS: Record<string, LucideIcon> = {
  "/discover": Compass,
  "/feed": Newspaper,
  "/groups": UsersRound,
  "/garage": Warehouse,
  "/shop": ShoppingBag,
};

// Celular: los enlaces de la barra no caben, así que van en una hoja que sube desde abajo
// (mismo estilo que el menú del usuario del Figma: "Menu open · Mobile")
export function MobileNav({ links }: { links: NavLink[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const pathname = usePathname();

  // Escape cierra y la página de atrás no hace scroll mientras está abierta
  useEffect(() => {
    if (!isOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open menu"
        aria-expanded={isOpen}
        className="flex size-10 items-center justify-center rounded-field transition-colors hover:bg-base-content/10"
      >
        <Menu size={22} strokeWidth={1.75} aria-hidden />
      </button>

      {/* Fondo y hoja siempre montados: así abren y cierran con transición */}
      <div
        aria-hidden={!isOpen}
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        inert={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-[70] rounded-t-box border-t border-white/16 bg-base-200 bg-[radial-gradient(circle_at_92%_-8%,color-mix(in_oklab,var(--color-primary)_12%,transparent),transparent_55%)] pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-16px_40px_-8px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <span aria-hidden className="mx-auto mt-2 block h-1 w-10 rounded-full bg-base-content/24" />
        <header className="flex items-center justify-between px-5 pt-3 pb-2">
          <h2 id={titleId} className="text-xs leading-4 font-semibold tracking-[0.96px] text-base-content/70 uppercase">
            Menu
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="flex size-9 items-center justify-center rounded-field hover:bg-base-content/10"
          >
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        <nav aria-label="Main" className="flex flex-col px-2">
          {links.map((link, index) => {
            const Icon = ICONS[link.href];
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                aria-current={isActive ? "page" : undefined}
                // Cada enlace entra un poquito después del anterior
                style={{ transitionDelay: isOpen ? `${120 + index * 50}ms` : "0ms" }}
                className={`flex h-12 items-center gap-4 rounded-field px-3 text-base leading-6 transition-[opacity,transform,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
                } ${isActive ? "bg-base-content/10 font-semibold" : "hover:bg-base-content/6"}`}
              >
                {Icon && (
                  <Icon
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden
                    className={isActive ? "text-primary" : "text-base-content/80"}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </nav>
      </section>
    </div>
  );
}
