<p align="center">
  <img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExb2pueHIzaW56aDZwZHBqbDFxamVnMW9xOXVnZWtvNmhxbHMyNW5zYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/h4T7ZXKvTyVksNC7Nr/giphy.gif" width="600" alt="Sports car banner"/>
</p>

# Supercoderosos — Frontend

## El proyecto

Los amantes de los carros y las motos no tienen un lugar centralizado para encontrar información de vehículos, conectar con gente que comparte su pasión o comprar repuestos para modificar su vehículo. Hoy tienen que saltar entre Marketplace, Facebook e Instagram para hacer cosas que deberían estar en una sola plataforma.

Este proyecto resuelve eso: un espacio donde los dueños de vehículos documentan la evolución de su build, la comparten con una comunidad que de verdad la entiende y encuentran los repuestos que necesitan, todo en un solo lugar.

La plataforma gira alrededor de cuatro elementos: el **vehículo**, su **build** (modificaciones), la **comunidad** que sigue esa evolución y la **tienda** donde se encuentran los repuestos.

Este repositorio contiene el **frontend**, hecho con Next.js. Consume la API del [backend](https://github.com/Desarrollo-de-Entornos-Digitales/backend-speek-262).

## Tecnologías

- **Framework:** Next.js (App Router) + React + TypeScript
- **Estilos:** Tailwind CSS v4 y daisyUI 5

---

## 1. Requisitos

- [Node.js](https://nodejs.org/) 20 o superior, y npm
- El [backend](https://github.com/Desarrollo-de-Entornos-Digitales/backend-speek-262) corriendo en local, o la API de producción

## 2. Instalación y ejecución

```bash
git clone https://github.com/Desarrollo-de-Entornos-Digitales/frontend-speek-262.git
cd frontend-speek-262
npm install
cp .env.example .env.local
```

| Variable | Para qué sirve |
|---|---|
| `NEXT_PUBLIC_API_URL` | Dirección del backend. En local: `http://localhost:3000`. Contra producción: `https://backend-speek-262-production.up.railway.app` |

Arranca el frontend:

```bash
npm run dev
```

Queda en `http://localhost:3001`. Usa el puerto `3001` porque el backend ya usa el `3000`.

## 3. Comandos útiles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca el frontend en el puerto 3001 y se recarga con cada cambio |
| `npm run build` | Compila el proyecto para producción |
| `npm run start` | Corre la versión compilada |
| `npm run lint` | Revisa el código con ESLint |

## 4. Enlaces

| Qué | Enlace |
|---|---|
| Frontend (Vercel) | https://frontend-speek-262.vercel.app |
| Backend (Railway) | https://backend-speek-262-production.up.railway.app |
| Swagger | https://backend-speek-262-production.up.railway.app/docs |
| Figma | https://www.figma.com/design/osb6wRrCrfrmdcGBJdHQ6W/Speek |

## 5. Arquitectura

### Autenticación

- **Login:** el formulario manda el usuario o correo y la contraseña a `POST /auth/login`, y el backend devuelve un `access_token`.
- **Registro:** el formulario manda el nombre, el usuario, el correo y la contraseña a `POST /auth/register`, y también devuelve un `access_token`.
- **Dónde se guarda el token:** en `localStorage`, con la clave `speek_token`, usando `src/shared/lib/session.ts`.
- **Cómo se envía:** `src/shared/lib/api.ts` lo agrega en cada petición con el encabezado `Authorization: Bearer <token>`.
- **Logout:** llama a `POST /auth/logout`, borra el token de `localStorage` y manda al usuario a `/login`.

### Autorización

- **AuthGuard** (`src/features/auth/components/AuthGuard.tsx`) envuelve las rutas privadas (hoy, el feed).
- **Sin sesión:** si no hay token, redirige a `/login`.
- **Cuando el backend responde 401:** `api.ts` borra el token y redirige a `/login`. Solo lo hace si había sesión; en el login, un 401 es contraseña incorrecta y se muestra el error.

### Estado

- **localStorage:** solo guarda el token (`speek_token`).
- **useFeed** (`src/features/feed/hooks/useFeed.ts`): maneja las publicaciones cargadas, la paginación, si está cargando, el error, cargar más (de 10 en 10) y mantener igual el like y el número de comentarios entre la tarjeta y el detalle.

### Estructura

| Carpeta | Para qué sirve |
|---|---|
| `app` | Las rutas y páginas de Next.js. `(auth)` es login y registro; `(app)` son las privadas. |
| `components` | Componentes reutilizables de interfaz (Button, InputText, Navbar…). |
| `features` | El código de cada funcionalidad: `auth`, `feed` y `groups`. |
| `shared` | Lo que usan varias partes: `api.ts`, `session.ts` y los tipos. |
| `styles` | Los estilos globales (`globals.css`). |
