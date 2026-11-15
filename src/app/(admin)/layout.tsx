import { Footer, Navbar } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";
import { CartButton } from "@/features/shop";
import { NotificationBell } from "@/features/notifications";
import { NAV_LINKS } from "@/shared/config/navigation";
import { Suspense } from "react";
import AdminTabs from "./admin-tabs";

// Panel de administración. El control por rol (solo admin) lo agrega Sofía en feature/session-store
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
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
      <main className="mx-auto w-full max-w-392 px-4 py-10 lg:px-8">
        {/* Suspense: las pestañas leen la URL con usePathname */}
        <Suspense>
          <AdminTabs />
        </Suspense>
        {children}
      </main>
      <Footer />
    </AuthGuard>
  );
}
