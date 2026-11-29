"use client";

import Link from "next/link";
import { CircleCheck, Search, X } from "lucide-react";

export const moderationDate = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const MODERATION_PAGE_SIZE = 8;

export function shorten(text: string | null, max = 90) {
  if (!text) return "Sin texto";
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

// Figma "Administración de contenido": title, subtitle and the Publicaciones / Comentarios tabs
export function ModerationHeader({ title, active }: { title: string; active: "posts" | "comments" }) {
  const tabs = [
    { id: "posts", label: "Publicaciones", href: "/admin/posts" },
    { id: "comments", label: "Comentarios", href: "/admin/comments" },
  ];
  return (
    <header className="flex flex-col gap-3">
      <span className="h-1 w-14 bg-primary" />
      <h1 className="font-display text-4xl font-bold uppercase italic lg:text-6xl">{title}</h1>
      <p className="text-base text-base-content/70">Revisa las publicaciones y los comentarios de la comunidad.</p>
      <nav aria-label="Tipo de contenido" className="mt-4 flex border-b border-white/10">
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active === tab.id ? "page" : undefined}
            className={`border-b-2 px-4 py-3 text-sm ${active === tab.id ? "border-primary" : "border-transparent text-base-content/70 hover:text-base-content"}`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function ModerationSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="moderation-search" className="text-[11px] font-semibold tracking-[0.14em] uppercase">
        Buscar contenido
      </label>
      <div className="flex h-13 items-center gap-3 rounded-field border border-base-300 bg-base-200 px-4 focus-within:border-primary">
        <Search aria-hidden size={18} className="text-base-content/60" />
        <input
          id="moderation-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Texto o autor"
          className="grow bg-transparent outline-none placeholder:text-base-content/50"
        />
      </div>
    </div>
  );
}

export function ResultNotice({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div role="status" className="flex w-full max-w-lg items-center gap-3 rounded-box border border-white/10 bg-base-200 p-3 shadow-lg">
      <CircleCheck aria-hidden size={22} className="shrink-0 rounded-md bg-success p-0.5 text-success-content" />
      <span className="flex-1 text-sm">{message}</span>
      <button type="button" aria-label="Cerrar aviso" onClick={onClose} className="cursor-pointer p-1 hover:opacity-70">
        <X aria-hidden size={16} />
      </button>
    </div>
  );
}

/** "Ver detalle" link + red "Eliminar" button of each row */
export function RowActions({ detailHref, onDelete }: { detailHref: string; onDelete: () => void }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Link href={detailHref} className="rounded-field px-3 py-2 text-sm font-semibold whitespace-nowrap hover:bg-base-300">
        Ver detalle
      </Link>
      <button type="button" onClick={onDelete} className="cursor-pointer rounded-field bg-error px-3 py-2 text-sm font-semibold text-error-content hover:bg-error/85">
        Eliminar
      </button>
    </div>
  );
}
