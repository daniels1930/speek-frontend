import type { PublicUser } from "@/shared/types/user";

// Usuario con sesión iniciada
export type AuthUser = PublicUser & {
  email: string;
  role: string;
  permissions: string[];
};

// Respuesta de login y registro
export type AuthResponse = {
  access_token: string;
  token_type: "Bearer";
  user: AuthUser;
};
