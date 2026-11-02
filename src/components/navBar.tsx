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
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-base-300 bg-base-100/80 px-6 backdrop-blur">
      {/* Izquierda: logo + links */}
      <div className="flex items-center gap-6">
        <Link href="/feed" className="text-xl font-bold italic tracking-wider">
          SPEEK
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                link.active
                  ? "bg-base-300 text-base-content"
                  : "text-base-content/70 hover:text-base-content"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Derecha: campana, carrito, menú de usuario */}
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost btn-circle" aria-label="Notifications">
          <div className="indicator">
            {hasNotifications && (
              <span className="indicator-item status status-primary" />
            )}
            <Bell className="size-5" />
          </div>
        </button>

        <button className="btn btn-ghost btn-circle" aria-label="Cart">
          <ShoppingCart className="size-5" />
        </button>

        {userMenu}
      </div>
    </header>
  );
}