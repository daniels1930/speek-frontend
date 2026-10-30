// Autor de una publicación: solo trae los datos públicos
export type PublicUser = {
  id: string;
  name: string;
  username: string;
  picture: string | null;
};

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
