import { session } from "./session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

function getHeaders(): HeadersInit {
  const token = session.getToken();
  const headers: HeadersInit = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

// Si el backend responde con error, lanza su mensaje; si no, devuelve el JSON tipado
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    // Si el token venció o no es válido (401), borra la sesión y redirige al login.
    // Sin sesión no se redirige: en el login, un 401 es una contraseña incorrecta y debe verse el error
    if (res.status === 401 && session.isAuthenticated()) {
      session.removeToken();
      if (typeof window !== "undefined") {
        window.location.replace("/login");
      }
    }

    const data = await res.json().catch(() => ({}));
    // Las validaciones del backend devuelven una lista de mensajes
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    throw new Error(message || "Something went wrong. Please try again.");
  }
  return res.json();
}

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    return handleResponse<T>(res);
  },

  // body es opcional porque el logout no envía datos
  async post<T>(endpoint: string, body?: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: getHeaders(),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return handleResponse<T>(res);
  },
};
