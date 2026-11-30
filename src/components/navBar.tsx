import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { MobileNav } from "./mobile-nav";
import { LinksList, NavLinks } from "./nav-links";

export type NavLink = {
  label: string;
  href: string;
};

type NavbarProps = {
  links: NavLink[];
  /** Botones a la derecha: campana de notificaciones y carrito */
  actions?: ReactNode;
  /** Menú del usuario con sesión */
  userMenu?: ReactNode;
  /** A dónde lleva el logo: la home con sesión; la landing pública pasa "/" */
  logoHref?: string;
};

export function Navbar({ links, actions, userMenu, logoHref = "/home" }: NavbarProps) {
  return (
    <header className="glow sticky top-0 z-50 flex h-18 items-center gap-1 border-b border-base-300 bg-base-200 px-4 sm:gap-4 lg:px-8">
      {/* Celular: botón de menú con los enlaces (en md+ van en la barra) */}
      <Suspense fallback={<span aria-hidden className="size-10 md:hidden" />}>
        <MobileNav links={links} />
      </Suspense>
      <Link href={logoHref} aria-label="Speek home" className="shrink-0">
        <Image src="/images/speek-logo.svg" alt="" width={156} height={22} priority className="h-auto w-28 sm:w-39" />
      </Link>

      <Suspense fallback={<LinksList links={links} />}>
        <NavLinks links={links} />
      </Suspense>

      <div className="flex-1" />

      {actions}
      {userMenu}
    </header>
  );
}
