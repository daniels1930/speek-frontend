import { Navbar, type NavLink } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";

// Las rutas que todavía no existen muestran la página 404
const links: NavLink[] = [
  { label: "My Garage", href: "/garage" },
  { label: "Discover", href: "/discover" },
  { label: "Community", href: "/feed", active: true },
  { label: "Shop", href: "/shop" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Navbar links={links} userMenu={<SessionMenu />} />
      <main className="mx-auto w-full max-w-4xl p-6">{children}</main>
    </AuthGuard>
  );
}
