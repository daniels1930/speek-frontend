export type AccountStatus = "active" | "suspended" | "closed";

/** One row of GET /users (admin): includes email, status and role */
export type AdminUser = {
  id: string;
  created_at: string;
  name: string;
  username: string;
  email: string;
  picture: string | null;
  status: AccountStatus;
  role: { id: string; role_name: string } | null;
};

/** Actions of the row menu (Figma: Suspender, Reactivar, Cambiar rol, Eliminar) */
export type UserAction = "suspend" | "reactivate" | "role" | "delete";
