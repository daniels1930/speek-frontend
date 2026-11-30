import type { Metadata } from "next";
import Link from "next/link";
import { ShieldOff } from "lucide-react";

export const metadata: Metadata = { title: "Access denied | Speek" };

// 403 (Figma "Acceso · Sin permisos"): RoleGuard sends here a signed-in user without the admin role
export default function AccessDeniedPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center gap-5 py-10 text-center">
      <span className="flex size-20 items-center justify-center rounded-box border border-primary bg-primary/10 text-primary">
        <ShieldOff aria-hidden size={30} />
      </span>
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Error 403 · Restricted access</p>
      <h1 className="font-display text-4xl font-bold uppercase italic lg:text-5xl">Access denied</h1>
      <p className="text-base">This panel is only for Speek admins.</p>
      <p className="max-w-lg text-base text-base-content/70">
        Your account does not have permission to enter. The User role does not give access to this panel.
      </p>
      <Link href="/home" className="mt-2 flex h-13 items-center rounded-field bg-base-content px-5 font-semibold text-base-100 hover:bg-base-content/85">
        Back to home
      </Link>
      <p className="text-xs text-base-content/60">If you think this is a mistake, contact an admin.</p>
    </section>
  );
}
