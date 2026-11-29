import { connection } from "next/server";
import { Suspense } from "react";
import { Footer, Navbar } from "@/components";
import { AuthGuard, SessionMenu } from "@/features/auth";
import { NotificationBell } from "@/features/notifications";
import { CartButton } from "@/features/shop";
import { NAV_LINKS } from "@/shared/config/navigation";

/**
 * Same frame as the (app) layout, for the /users/... routes (the URLs do not change).
 * They live in their own route group because /users/[id] has generateMetadata with the rider's name:
 * that needs the id on request, and Cache Components asks for a request-time marker that renders
 * outside AuthGuard (AuthGuard only shows its content in the browser, so a marker inside it never runs).
 */
export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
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
        <main className="mx-auto w-full max-w-392 px-4 py-10 lg:px-8">{children}</main>
        <Footer />
      </AuthGuard>
      <Suspense>
        <RequestTimeMarker />
      </Suspense>
    </>
  );
}

async function RequestTimeMarker() {
  await connection();
  return null;
}
