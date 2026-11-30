import { Footer, Navbar } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";
import { NotificationBell } from "@/features/notifications";
import { CartButton } from "@/features/shop";
import { NAV_LINKS } from "@/shared/config/navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex min-h-dvh flex-col">
        <Navbar
          links={NAV_LINKS}
          actions={
            <>
              <NotificationBell />
              <CartButton />
            </>
          }
          userMenu={<SessionMenu />}
        />
        <main className="mx-auto w-full max-w-392 flex-1 px-4 py-10 lg:px-8">{children}</main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
