import { Footer, Navbar, type NavLink } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";

// Las rutas que todavía no existen muestran la página 404
const links: NavLink[] = [
  { label: "Discover", href: "/discover" },
  { label: "Community", href: "/feed", active: true },
  { label: "Groups", href: "/groups" },
  { label: "My Garage", href: "/garage" },
  { label: "Shop", href: "/shop" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Navbar links={links} userMenu={<SessionMenu />} />
      <main className="mx-auto w-full max-w-392 px-4 py-10 lg:px-8">{children}</main>
      <Footer />
    </AuthGuard>
  );
}
