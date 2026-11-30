import { Footer, Navbar } from "@/components";
import { AuthGuard, RoleGuard, SessionMenu, USER_ROLES } from "@/features/auth";
import { CartButton } from "@/features/shop";
import { NotificationBell } from "@/features/notifications";
import { NAV_LINKS } from "@/shared/config/navigation";
import { Suspense } from "react";
import AdminTabs from "./admin-tabs";

// Panel de administración: protegido por sesión (AuthGuard) y rol "admin" (RoleGuard)
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <RoleGuard allowedRoles={[USER_ROLES.ADMIN]}>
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
          <main className="mx-auto w-full max-w-392 flex-1 px-4 py-10 lg:px-8">
            {/* Suspense: las pestañas leen la URL con usePathname */}
            <Suspense>
              <AdminTabs />
            </Suspense>
            {children}
          </main>
          <Footer />
        </div>
      </RoleGuard>
    </AuthGuard>
  );
}
