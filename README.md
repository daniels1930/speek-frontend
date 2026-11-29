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
- **Estado global:** Zustand
- **Pruebas E2E:** Playwright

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
| `npm run test:e2e` | Corre las pruebas E2E con Playwright (arranca el frontend solo; el backend debe estar corriendo) |
| `npm run test:e2e:ui` | Abre las pruebas E2E en la interfaz de Playwright para verlas paso a paso |

La primera vez que se corren las pruebas hay que descargar el navegador:

```bash
npx playwright install chromium
```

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
- **useToastStore** (`src/shared/store/toast.store.ts`, Zustand): los avisos flotantes de toda la app. Reemplaza `window.alert`; el `Toaster` del layout raíz los muestra y se quitan solos a los 4 segundos.
- **useFeed** (`src/features/feed/hooks/useFeed.ts`): maneja las publicaciones cargadas, la paginación, si está cargando, el error, cargar más (de 10 en 10) y mantener igual el like y el número de comentarios entre la tarjeta y el detalle.

### Estructura

| Carpeta | Para qué sirve |
|---|---|
| `app` | Solo las rutas de Next.js. `(auth)` es login, registro y recuperar contraseña; `(app)` son las privadas con la barra; `(admin)` es el panel de administración; `(onboarding)` es el onboarding sin barra. |
| `components` | Componentes reutilizables de interfaz (Button, InputText, Navbar, Alert, EmptyState, LoadingState, ErrorState, ConfirmModal…). |
| `features` | El código de cada funcionalidad: `auth`, `feed`, `groups`, `profile`, `admin`, `garage`, `build`, `shop`, `notifications` y `settings`. |
| `shared` | Lo que usan varias partes: `api.ts`, `session.ts`, los stores de Zustand, los enlaces de la barra y los tipos. |
| `e2e` | Las pruebas de Playwright. |
| `styles` | Los estilos globales (`globals.css`). |

## 6. Módulos

Cada integrante documenta aquí su parte cuando la termina: qué rutas hizo, qué endpoints del backend usa y cómo se prueba.

### Daniels — Garaje y build

Rutas: `/garage`, `/garage/new`, `/vehicles/[id]`, `/vehicles/[id]/edit`, `/vehicles/[id]/questions`, `/vehicles/[id]/build`, `/dream-garage`. También la configuración de Playwright y el despliegue.

### Paula — Inicio, cuentas, perfiles y administración

Rutas: `/`, `/home`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/onboarding`, `/profile`, `/profile/edit`, `/users/[id]`, `/users/[id]/followers`, `/admin/users`, `/admin/posts`, `/admin/comments`, `/forbidden` y la página 404.

Pruebas E2E (`e2e/auth.spec.ts`), con el backend corriendo y el seed cargado:

| Prueba | Qué comprueba |
|---|---|
| Registro | Una persona nueva se registra y queda con la sesión guardada en el store |
| Errores del registro | El formulario vacío muestra el mensaje de cada campo |
| Login | `santi_dream` inicia sesión y llega a una página con sesión |
| Contraseña incorrecta | Se queda en `/login` y ve "Invalid credentials" |
| 403 en admin | Un usuario normal que abre `/admin/users` termina en `/forbidden` |
| Admin sin sesión | `/admin/users` sin sesión manda a `/login` |

Cada corrida crea un usuario nuevo `e2e_…` en la base de datos local.

### Diana — Comunidad, Discover y grupos

Rutas: `/feed`, `/posts/new`, `/posts/[id]`, `/saved`, `/discover`, `/search`, `/groups`, `/groups/new`, `/groups/[id]`.

### Sofía — Sesión, tienda, notificaciones y configuración

Rutas: `/shop`, `/shop/[id]`, `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/notifications`, `/settings`. También el store de sesión con Zustand y el control de rutas por rol.
