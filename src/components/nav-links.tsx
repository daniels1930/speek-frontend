"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "./navBar";

type LinksListProps = {
  links: NavLink[];
  pathname?: string;
};

// Lista de enlaces. Sin pathname ninguno sale activo (es lo que se ve mientras carga la URL)
export function LinksList({ links, pathname }: LinksListProps) {
  return (
    <nav className="hidden items-center gap-1 pl-6 md:flex">
      {links.map((link) => {
        const isActive = !!pathname && (pathname === link.href || pathname.startsWith(`${link.href}/`));
        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={false}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-9 items-center rounded-sm px-3 text-sm font-semibold tracking-[0.14px] transition ${
              isActive ? "bg-base-content/24 text-base-content" : "text-base-content/70 hover:text-base-content"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Enlaces de la barra: marca el activo según la URL actual (incluye las subrutas).
// Va dentro de <Suspense> porque usePathname solo existe al abrir la página
export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return <LinksList links={links} pathname={pathname} />;
}
