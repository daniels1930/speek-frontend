import { session } from "./session";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// isJson en false para subir archivos: el navegador pone el Content-Type de FormData
function getHeaders(isJson = true): HeadersInit {
  const token = session.getToken();
  const headers: Record<string, string> = isJson ? { "Content-Type": "application/json" } : {};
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
  // 204 No Content (por ejemplo, al eliminar): no hay JSON que leer
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function send<T>(method: string, endpoint: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: getHeaders(),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return handleResponse<T>(res);
}

export const api = {
  async get<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    return handleResponse<T>(res);
  },

  // body es opcional porque el logout no envía datos
  post<T>(endpoint: string, body?: unknown): Promise<T> {
    return send<T>("POST", endpoint, body);
  },

  patch<T>(endpoint: string, body?: unknown): Promise<T> {
    return send<T>("PATCH", endpoint, body);
  },

  put<T>(endpoint: string, body?: unknown): Promise<T> {
    return send<T>("PUT", endpoint, body);
  },

  delete<T = void>(endpoint: string): Promise<T> {
    return send<T>("DELETE", endpoint);
  },

  // Subir imágenes: formData.append("file", archivo); api.upload("/ruta", formData)
  async upload<T>(endpoint: string, formData: FormData, method: "POST" | "PATCH" = "POST"): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: getHeaders(false),
      body: formData,
    });
    return handleResponse<T>(res);
  },
};
