import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ShoppingCart } from "lucide-react";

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
    <header className="glow sticky top-0 z-50 flex h-18 items-center gap-1 border-b border-base-300 bg-base-200 px-4 sm:gap-4 lg:px-8">
      <Link href="/feed" aria-label="Speek home" className="shrink-0">
        <Image src="/images/speek-logo.svg" alt="" width={156} height={22} priority className="h-auto w-28 sm:w-39" />
      </Link>

      <nav className="hidden items-center gap-1 pl-6 md:flex">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            prefetch={false}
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

      <Link href="/notifications" prefetch={false} aria-label="Notifications" className="btn btn-ghost btn-square relative size-11 lg:size-13">
        <Bell className="size-5" strokeWidth={1.75} />
        {hasNotifications && <span className="absolute top-3.5 right-3 size-2 rounded-full bg-accent" />}
      </Link>

      <Link href="/cart" prefetch={false} aria-label="Cart" className="btn btn-ghost btn-square size-11 lg:size-13">
        <ShoppingCart className="size-5" strokeWidth={1.75} />
      </Link>

      {userMenu}
    </header>
  );
}
