import { useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

// isJson en false para subir archivos: el navegador pone el Content-Type de FormData
function getHeaders(isJson = true): HeadersInit {
  const token = useSessionStore.getState().token;
  const headers: Record<string, string> = isJson ? { "Content-Type": "application/json" } : {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export type ApiRequestOptions = {
  /**
   * When true, a 401 response will NOT automatically clear the session or trigger the expired-session toast.
   * Used by authenticated endpoints that return 401 for an incorrect password confirmation
   * (/users/me/email, /users/me/password, /users/me/close).
   */
  skipSessionExpiry?: boolean;
};

// Si el backend responde con error, lanza su mensaje; si no, devuelve el JSON tipado
async function handleResponse<T>(res: Response, options?: ApiRequestOptions): Promise<T> {
  if (!res.ok) {
    // Si el token venció o no es válido (401), limpia la sesión y avisa con Toast.
    // AuthGuard detecta isAuthenticated=false y redirige a /login sin recargar la página
    // para que el Toast siga visible. Sin sesión no se dispara: en el login un 401 es contraseña incorrecta.
    if (
      res.status === 401 &&
      !options?.skipSessionExpiry &&
      useSessionStore.getState().isAuthenticated
    ) {
      useSessionStore.getState().clearSession();
      useToastStore.getState().show("Your session has expired. Please log in again.", "warning");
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

async function send<T>(
  method: string,
  endpoint: string,
  body?: unknown,
  options?: ApiRequestOptions,
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: getHeaders(),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return handleResponse<T>(res, options);
}

export const api = {
  async get<T>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: getHeaders(),
    });
    return handleResponse<T>(res, options);
  },

  // body es opcional porque el logout no envía datos
  post<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return send<T>("POST", endpoint, body, options);
  },

  patch<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return send<T>("PATCH", endpoint, body, options);
  },

  put<T>(endpoint: string, body?: unknown, options?: ApiRequestOptions): Promise<T> {
    return send<T>("PUT", endpoint, body, options);
  },

  delete<T = void>(endpoint: string, options?: ApiRequestOptions): Promise<T> {
    return send<T>("DELETE", endpoint, undefined, options);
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
