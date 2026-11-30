import type { Metadata } from "next";
import AdminUsersPanel from "@/features/admin/components/AdminUsersPanel";

export const metadata: Metadata = { title: "Users and roles | Speek" };

// Protected by the (admin) layout: AuthGuard (session) + RoleGuard (admin role, otherwise /forbidden)
export default function UsersAndRolesPage() {
  return <AdminUsersPanel />;
}
