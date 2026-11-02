import { Navbar, type NavLink } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";

// Only Feed for now: the other routes don't exist yet
const links: NavLink[] = [{ label: "Feed", href: "/feed", active: true }];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Navbar links={links} userMenu={<SessionMenu />} />
      <main className="mx-auto w-full max-w-4xl p-6">{children}</main>
    </AuthGuard>
  );
}
