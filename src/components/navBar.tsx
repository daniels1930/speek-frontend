import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, Search, ShoppingCart } from "lucide-react";

export type NavLink = {
  label: string;
  href: string;
  active?: boolean;
};

type NavbarProps = {
  links: NavLink[];
  userMenu?: ReactNode;
  hasNotifications?: boolean;
};

export function Navbar({ links, userMenu, hasNotifications = false }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 flex h-18 items-center gap-1 border-b border-base-300 bg-base-200 px-4 sm:gap-4 lg:px-12">
      <Link href="/feed" aria-label="Speek home" className="shrink-0">
        <Image src="/images/speek-logo.svg" alt="" width={156} height={22} priority className="h-auto w-28 sm:w-39" />
      </Link>

      <nav className="hidden items-center gap-1 pl-6 md:flex">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            aria-current={link.active ? "page" : undefined}
            className={`flex h-9 items-center rounded-sm px-3 text-sm font-semibold tracking-[0.14px] transition ${
              link.active
                ? "bg-base-content/24 text-base-content"
                : "text-base-content/70 hover:text-base-content"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="flex-1" />

      {/* La búsqueda todavía no existe: al enviar lleva a /search */}
      <form action="/search" role="search" className="hidden lg:block">
        <label className="flex h-11 w-70 items-center gap-3 rounded-field border border-base-300 bg-base-200 px-4 focus-within:outline-2 focus-within:outline-primary">
          <Search className="size-5 shrink-0 text-base-content/70" strokeWidth={1.75} aria-hidden="true" />
          <input
            type="search"
            name="q"
            placeholder="Search parts, builds…"
            aria-label="Search parts and builds"
            className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-base-content/70"
          />
        </label>
      </form>

      <Link href="/notifications" aria-label="Notifications" className="btn btn-ghost btn-square relative size-11 lg:size-13">
        <Bell className="size-5" strokeWidth={1.75} />
        {hasNotifications && <span className="absolute top-3.5 right-3 size-2 rounded-full bg-accent" />}
      </Link>

      <Link href="/cart" aria-label="Cart" className="btn btn-ghost btn-square size-11 lg:size-13">
        <ShoppingCart className="size-5" strokeWidth={1.75} />
      </Link>

      {userMenu}
    </header>
  );
}
