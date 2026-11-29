import { api } from "@/shared/lib/api";
import type { AccountStatus, AdminUser } from "../types";

// Admin endpoints of the users module. The backend checks the permissions and blocks actions on your own account
export const adminUsersService = {
  /** Full list, filtered by text (name, username or email) and status on the backend */
  list(search: string, status: AccountStatus | ""): Promise<AdminUser[]> {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    const query = params.toString();
    return api.get<AdminUser[]>(`/users${query ? `?${query}` : ""}`);
  },

  suspend(id: string): Promise<AdminUser> {
    return api.patch<AdminUser>(`/users/${id}/suspend`);
  },

  reactivate(id: string): Promise<AdminUser> {
    return api.patch<AdminUser>(`/users/${id}/reactivate`);
  },

  /** role: "user" | "admin" (role names of the backend) */
  changeRole(id: string, role: string): Promise<AdminUser> {
    return api.patch<AdminUser>(`/users/${id}/role`, { role });
  },

  remove(id: string): Promise<unknown> {
    return api.delete(`/users/${id}`);
  },
};
