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
| `NEXT_PUBLIC_API_URL` | Dirección del backend. En local: `http://localhost:3000`. Contra producción: `https://backend-speek-262-production-48e6f1bb.up.railway.app` |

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
| Backend (Railway) | https://backend-speek-262-production-48e6f1bb.up.railway.app |
| Swagger | https://backend-speek-262-production-48e6f1bb.up.railway.app/docs |
| Figma | https://www.figma.com/design/osb6wRrCrfrmdcGBJdHQ6W/Speek |

## 5. Arquitectura

### Autenticación

- **Login:** el formulario manda el usuario o correo y la contraseña a `POST /auth/login`, y el backend devuelve `{ access_token, user }`.
- **Registro:** el formulario manda el nombre, el usuario, el correo y la contraseña a `POST /auth/register`, y también devuelve `{ access_token, user }`.
- **Dónde se guarda la sesión:** en `localStorage`, bajo la clave **`speek_session`**, mediante `useSessionStore` (`src/shared/store/session.store.ts`, Zustand con `persist`). Persiste `{ user, token }` sanitizando el usuario y su rol (`user` o `admin`), y limpia cualquier clave heredada `speek_token`.
- **Cómo se envía el token:** `src/shared/lib/api.ts` lee `useSessionStore.getState().token` y lo agrega en cada petición con el encabezado `Authorization: Bearer <token>`.
- **Logout:** `useSessionStore.getState().logout()` llama a `POST /auth/logout`, limpia la sesión local (`clearSession`), vacía automáticamente los stores dependientes (carrito y notificaciones) y redirige a `/login`.

### Autorización

- **AuthGuard** (`src/features/auth/components/AuthGuard.tsx`) envuelve todas las rutas privadas de los grupos `(app)` y `(onboarding)`. Espera a que `useSessionStore` termine de hidratarse desde `localStorage` (`hasHydrated`) antes de decidir.
- **RoleGuard** (`src/features/auth/components/RoleGuard.tsx`) protege el grupo `(admin)`: si no hay sesión redirige a `/login`, y si el usuario autenticado no tiene el rol `admin`, redirige a `/forbidden` (403).
- **Sin sesión:** si `isAuthenticated` es `false` tras hidratar, `AuthGuard` redirige a `/login`.
- **Cuando el backend responde 401:** `api.ts` llama a `clearSession()` y muestra un `Toast` de sesión expirada, tras lo cual `AuthGuard` redirige a `/login` sin recargar la página. Las peticiones autenticadas que validan la contraseña actual en `/settings` (`/users/me/email`, `/users/me/password`, `/users/me/close`) pasan `{ skipSessionExpiry: true }` para mostrar `"Wrong current password"` en el formulario sin cerrar la sesión.

### Estado

- **useSessionStore** (`src/shared/store/session.store.ts`, Zustand + `persist` en **`speek_session`**): guarda `{ user, token, role, isAuthenticated, hasHydrated }` y expone `login`, `logout`, `clearSession` y `updateUser` (actualización parcial segura sin sobreescribir el rol ni guardar campos internos como `token_version`).
- **useCartStore** (`src/features/cart/store/cart.store.ts`, Zustand + `persist` en **`speek_cart`**): persiste `{ items }` para mostrar el carrito al instante mientras sincroniza con el backend (`GET /cart/me`), que es la fuente de verdad. Bloquea botones por ítem (`pendingIds`) durante peticiones `POST`/`PATCH`/`DELETE /cart` y se vacía automáticamente al confirmar compra (`POST /orders`) o al cerrarse la sesión.
- **useNotificationsStore** (`src/features/notifications/store/notifications.store.ts`, Zustand + `persist` en **`speek_notifications`**): persiste únicamente `{ unreadCount }` en `localStorage` para que la campana de la barra muestre el punto naranja al instante; la lista `items` siempre se pide fresca a `GET /notifications`. Se limpia automáticamente al cerrar o expirar la sesión.
- **useToastStore** (`src/shared/store/toast.store.ts`, Zustand): los avisos flotantes de toda la app. Reemplaza `window.alert`; el `Toaster` del layout raíz los muestra y se quitan solos a los 4 segundos.
- **useFeed** (`src/features/feed/hooks/useFeed.ts`): maneja las publicaciones cargadas, la paginación, si está cargando, el error, cargar más (de 10 en 10) y mantener igual el like y el número de comentarios entre la tarjeta y el detalle.

### Estructura

| Carpeta | Para qué sirve |
|---|---|
| `app` | Solo las rutas de Next.js. `(auth)` es login, registro y recuperar contraseña; `(app)` son las privadas con la barra; `(admin)` es el panel de administración; `(onboarding)` es el onboarding sin barra. |
| `components` | Componentes reutilizables de interfaz (Button, InputText, Navbar, Alert, EmptyState, LoadingState, ErrorState, ConfirmModal…). |
| `features` | El código de cada funcionalidad: `auth`, `home`, `feed`, `saved-posts`, `discover`, `groups`, `profile`, `admin`, `garage`, `build`, `questions`, `dream-garage`, `shop`, `cart`, `orders`, `notifications` y `settings`. |
| `shared` | Lo que usan varias partes: `api.ts`, `session.ts`, los stores de Zustand (`session.store.ts`, `toast.store.ts`), los enlaces de la barra y los tipos. |
| `e2e` | Las pruebas de Playwright. |
| `styles` | Los estilos globales (`globals.css`). |

## 6. Módulos

Cada integrante documenta aquí su parte cuando la termina: qué rutas hizo, qué endpoints del backend usa y cómo se prueba.

### Daniels — Garaje y build

Rutas: `/garage`, `/garage/new`, `/vehicles/[id]`, `/vehicles/[id]/edit`, `/vehicles/[id]/questions`, `/vehicles/[id]/build`, `/dream-garage`. También la configuración de Playwright y el despliegue en Vercel.

Código: `src/features/garage`, `src/features/build`, `src/features/questions` y `src/features/dream-garage`.

#### Funcionalidades y cómo validarlas

| Funcionalidad | Ruta | Endpoints del backend | Cómo validarla |
|---|---|---|---|
| Mi garaje | `/garage` | `GET /car/user/:id`, `PATCH /car/:id/principal`, `GET /saved-cars/me?context=dream_garage` | Con `juanes_z` se ven sus carros con el principal primero. "Set as main" cambia el principal. La pestaña Dream Garage muestra cuántos tiene guardados |
| Agregar y editar vehículo | `/garage/new`, `/vehicles/[id]/edit` | `POST /car`, `PATCH /car/:id`, `DELETE /car/:id`, `POST /uploads`, `POST /car-photos`, `DELETE /car-photos/:id` | Enviar vacío muestra el error de cada campo. Con datos válidos el vehículo aparece en el garaje y en su perfil, con foto y galería |
| Perfil del vehículo | `/vehicles/[id]` | `GET /car/:id`, `POST /saved-cars`, `DELETE /saved-cars/:id`, `POST /followers`, `DELETE /followers/:id` | Se ven las especificaciones, la galería y el banner con el modelo 3D pintado del color del vehículo. Con "Follow vehicle" se sigue y también se puede guardar en el Dream Garage |
| Build | `/vehicles/[id]/build` | `GET /modifications/car/:id/history`, `GET /modification-catalog`, `POST /modifications`, `PATCH /modifications/:id`, `PATCH /modifications/:id/install`, `DELETE /modifications/:id`, `POST /modification-photos` | El dueño agrega una mejora planeada, la marca como instalada y la borra. Sin pieza ni nombre no se guarda |
| Preguntas | `/vehicles/[id]/questions` | `GET /question/car/:id`, `POST /question`, `POST /answers`, `POST /answers/:id/like`, `DELETE /answers/:id/like` | Preguntar, responder, responder a una respuesta y dar like. Las respuestas del dueño llevan la etiqueta OWNER |
| Dream Garage | `/dream-garage` | `GET /saved-cars/me?context=dream_garage`, `DELETE /saved-cars/:id` | Con `santi_dream` se ven los vehículos guardados. Al quitar uno, la tarjeta sale al instante y vuelve si el backend falla |

Pruebas E2E (`e2e/signed-in/`), con el backend corriendo y el seed cargado. Usan la sesión de `santi_dream` que guarda `e2e/auth.setup.ts`:

| Prueba | Qué comprueba |
|---|---|
| Garaje (`garage.spec.ts`) | Agregar un vehículo, los errores del formulario vacío y editarlo |
| Build (`build.spec.ts`) | Agregar una mejora planeada, instalarla, borrarla y los errores del formulario |
| Preguntas (`questions.spec.ts`) | El modal valida los campos, preguntar, responder, dar like y la etiqueta OWNER |
| Dream Garage (`dream-garage.spec.ts`) | Guardar un vehículo, verlo y quitarlo, y que la tarjeta vuelva si falla el backend |
| Básicas (`e2e/smoke.spec.ts`) | Sin sesión una ruta privada manda al login, y la página 404 |

### Paula — Inicio, cuentas, perfiles y administración

Rutas: `/`, `/home`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/onboarding`, `/profile`, `/profile/edit`, `/users/[id]`, `/users/[id]/followers`, `/admin/users`, `/admin/posts`, `/admin/comments`, `/forbidden` y la página 404.

Código: `src/features/auth` (formularios de cuenta y onboarding), `src/features/home` (landing y home), `src/features/profile` (perfiles y seguidores) y `src/features/admin` (panel de administración).

Usuarios del seed para probar (contraseña `Password123!`): `admin_speek` (administrador), `juanes_z`, `valen_moto` y `santi_dream` (usuarios normales).

#### Funcionalidades y cómo validarlas

| Funcionalidad | Ruta | Endpoints del backend | Cómo validarla |
|---|---|---|---|
| Landing pública | `/` | — (contenido fijo, fotos y videos del Figma) | Sin sesión: SPEEK se enciende en blanco, corre el video con "Your ride · Your people · Your parts" palabra por palabra y al final SPEEK queda en rojo. Al bajar se ven el marquee, el manifiesto, "Tell it here", las cajas con video, el carrusel 3D (tarjetas en gris que se levantan y toman color con el cursor), About us y "Ready to show yours?" (letras que se levantan y botón magnético). Con sesión, `/` lleva a `/home` |
| Home | `/home` | `GET /car/featured`, `GET /car/popular-builds`, `GET /post/feed` | Con sesión se ven los botones "Go to my garage" / "New post", el mosaico de 5 tarjetas de Featured vehicles y Popular builds ("Load more builds" trae más) y "Latest posts" con "Load more posts". Si hay menos de 5 vehículos, los espacios se llenan con tarjetas de ejemplo del Figma |
| Registro | `/register` | `POST /auth/register` | Enviar vacío muestra el error de cada campo. Con datos válidos se crea la cuenta, se guarda la sesión y abre el onboarding. Un correo repetido muestra el error del backend |
| Login | `/login` | `POST /auth/login` | Con `santi_dream` entra. Con una contraseña incorrecta muestra "Invalid credentials" debajo del campo. Si el usuario no terminó el onboarding, lo lleva ahí |
| Recuperar contraseña | `/forgot-password` | `POST /auth/forgot-password` | Un correo inválido muestra error. Uno válido muestra "Check your inbox" y permite reenviar |
| Restablecer contraseña | `/reset-password?token=…` | `POST /auth/reset-password` | Fuera de producción `forgot-password` devuelve `reset_token`: con él se cambia la contraseña y sale "Password updated". Sin token, o con uno usado o vencido, sale "Link expired" y se pide uno nuevo |
| Onboarding | `/onboarding` | `PATCH /users/me/onboarding` | Una cuenta nueva pasa por los 4 pasos. Las tarjetas de "What do you ride?" flotan y se levantan al pasar el cursor o elegirlas. "Continue" sin elegir muestra un error. El último paso cambia si elige carro/moto ("Your garage is ready") o "Not yet" ("You're in") |
| Mi perfil | `/profile` | `GET /users/me` | Pestañas Vehicles, Builds, Posts y Groups con estados vacíos y estadísticas del garaje. "Share profile" copia el enlace |
| Perfil de otro usuario | `/users/[id]` | `GET /users/:id`, `GET /followers`, `POST /followers`, `DELETE /followers/:id` | "Follow" cambia al instante y suma un seguidor. Si el backend falla, vuelve atrás y muestra un toast. El título de la pestaña lleva el nombre del usuario (`generateMetadata`) |
| Editar perfil | `/profile/edit` | `PATCH /users/me`, `POST /uploads` | La vista previa cambia mientras se escribe. Un username repetido (por ejemplo `juanes_z`) muestra la alerta y el error en el campo. Al guardar, el menú de la barra muestra el nuevo nombre y foto |
| Seguidores y seguidos | `/users/[id]/followers` | `GET /followers` | Las pestañas cambian la URL (`?tab=following`). La búsqueda filtra, "Load more" muestra de 8 en 8 y una lista vacía muestra su estado |
| Administración de usuarios | `/admin/users` | `GET /users`, `PATCH /users/:id/suspend`, `/reactivate`, `/role`, `DELETE /users/:id` | Con `admin_speek`: buscar, filtrar, suspender, reactivar, cambiar rol y eliminar (este último pide escribir el username exacto). En la propia cuenta el menú aparece deshabilitado |
| Moderar publicaciones | `/admin/posts` | `GET /post/feed`, `GET /post/:id`, `GET /comments/post/:id`, `DELETE /post/:id`, `DELETE /comments/:id` | Buscar, paginar, abrir "Ver detalle" (`?post=ID`) y eliminar la publicación o un comentario con su modal |
| Moderar comentarios | `/admin/comments` | `GET /post/feed`, `GET /comments/post/:id`, `DELETE /comments/:id` | Lista todos los comentarios con su publicación. Se pueden buscar, paginar y eliminar |
| 403 | `/forbidden` | — | Con `santi_dream`, abrir `/admin/users` lleva a "Access denied" |
| 404 | cualquier ruta que no existe | — | Abrir `/esta-ruta-no-existe` muestra "Wrong turn." |

Todas las pantallas con datos tienen estado de carga, vacío y error. Los errores se muestran con Alert o Toast, nunca con `window.alert`.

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

#### Funcionalidades, endpoints y validación

| Área | Endpoints utilizados | Cómo validarla |
|---|---|---|
| Feed y detalle | `GET /post/feed?page={page}&limit=10`; `GET /post/:id`; `POST /likes/toggle`; `GET /comments/post/:id`; `POST /comments` | En `/feed`, cargar más publicaciones, abrir un detalle, dar like y comentar. La prueba E2E también verifica que el like vuelva a su estado anterior si falla la petición. |
| Crear publicación | `POST /uploads` para subir imágenes; `POST /post` para crear la publicación; `POST /post-media` para asociar imágenes | En `/posts/new`, publicar una descripción o una imagen y comprobar que la publicación aparece en el feed. |
| Publicaciones guardadas | `GET /saved-post/me`; `DELETE /saved-post/:postId` | En `/saved`, comprobar la lista, retirar una publicación y usar la paginación. **El botón de guardar en la tarjeta del feed aún no está conectado a una petición de guardado.** |
| Discover y búsqueda | `GET /car/popular-builds`; `GET /car/featured`; `GET /post`; `GET /car/search?q={query}` | En `/discover`, revisar builds, vehículos y publicaciones recientes. En `/search`, buscar y probar los filtros disponibles. |
| Grupos | `GET /group?search={query}`; `GET /group/:id`; `GET /group-members?group_id={id}`; `GET /group-members?user_id={id}`; `GET /post/group/:id`; `POST /group`; `POST /group-members`; `DELETE /group-members/:membershipId` | En `/groups`, buscar, crear un grupo y probar unirse o salir. Abrir `/groups/[id]` para revisar sus miembros y publicaciones. |

Las pruebas de `e2e/community.spec.ts` cubren la paginación del feed, el encabezado del detalle, likes, comentarios y la recuperación del estado cuando falla un like. `e2e/profile-navigation.spec.ts` comprueba la resolución del seguidor desde una notificación, el orden de marcado como leída, el manejo de errores y los enlaces de perfiles en feed, búsqueda y comentarios/respuestas. Estas pruebas usan respuestas simuladas para la API.

Rutas: `/feed`, `/posts/new`, `/posts/[id]`, `/saved`, `/discover`, `/search`, `/groups`, `/groups/new`, `/groups/[id]`.

### Sofía — Sesión, tienda, notificaciones y configuración

Rutas: `/shop`, `/shop/[id]`, `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/notifications`, `/settings`. También el store de sesión con Zustand y el control de rutas por rol.

#### Funcionalidades y cómo validarlas

| Funcionalidad | Ruta | Endpoints del backend | Cómo validarla |
|---|---|---|---|
| Catálogo y detalle de tienda | `/shop`, `/shop/[id]` | `GET /product`, `GET /product/:id`, `GET /product-categories`, `GET /product-photos/product/:id`, `GET /modifications/product/:id` | Filtrar por categoría, tipo de vehículo y búsqueda con debounce; abrir un producto, ver galería y builds que usan la pieza, y pulsar "Add to cart" |
| Carrito y resumen de compra | `/cart`, `/checkout` | `GET /cart/me`, `POST /cart`, `PATCH /cart/:id`, `DELETE /cart/:id`, `GET /orders/checkout-preview`, `POST /orders` | Cambiar cantidades con `−` / `+`, eliminar con la papelera, abrir el modal "PAY FOR THE CART", verificar el total oficial del servidor y confirmar con "Confirm purchase" |
| Mis pedidos y detalle | `/orders`, `/orders/[id]` | `GET /orders/me`, `GET /orders/:id` | Revisar el listado con badges de estado (`pending`, `completed`, `cancelled`), paginar con "Load more orders" y abrir el detalle con los ítems y `price_at_purchase` |
| Notificaciones | `/notifications` | `GET /notifications`, `PATCH /notifications/:id` | Ver el punto naranja en la campana cuando hay no leídas, filtrar entre "All" y "Unread", pulsar una notificación para marcarla como leída y navegar a su destino, o pulsar "Mark all as read" |
| Configuración de cuenta | `/settings` | `GET /users/me`, `PATCH /users/me/email`, `PATCH /users/me/password`, `PATCH /users/me/notification-settings`, `PATCH /users/me/privacy`, `POST /users/me/close` | Cambiar correo o contraseña validando la contraseña actual (`"Wrong current password"` en 401 sin cerrar sesión), activar/desactivar switches con actualización optimista, o cerrar cuenta desde "Danger zone" |

Pruebas E2E (`e2e/shop.spec.ts`), con el backend corriendo en local y el seed cargado:

| Prueba | Qué comprueba |
|---|---|
| Compra de punta a punta | Con la sesión del `storageState` (`santi_dream`), cuenta los pedidos actuales en `/orders`, vacía cualquier carrito previo, entra a `/shop`, agrega un producto, va a `/cart`, guarda el nombre del producto y el total del resumen, confirma con `"Confirm purchase"`, verifica en `/orders/[id]` que muestre el mismo producto, que `data-testid="order-total"` coincida con el total de `/cart` y que `data-testid="order-status"` sea exactamente `"pending"`, comprueba que el carrito quedó vacío (`GET /cart/me` y EmptyState en `/cart`) y verifica en `/orders` que haya exactamente una tarjeta más |
| Pedido inexistente (`/orders/999999`) | Muestra el estado `"Order not found"` |
| Pedido de otro usuario (`/orders/1`) | Con `santi_dream`, visitar el pedido de `juanes_z` muestra `"Order not found"` y no filtra totales, estado ni productos |
| Checkout con carrito vacío | Con el carrito vacío, visitar `/checkout` redirige automáticamente a `/cart` |
| Navegación protegida de la tienda | Sin sesión (`storageState` vacío), visitar `/cart` y `/orders` redirige automáticamente a `/login` |

## 7. Créditos

Modelos 3D del banner del build:

- [Chevrolet Corvette C8 Z06](https://sketchfab.com/3d-models/chevrolet-corvette-c8-z06-performance-package-2e8fa3f002974a689cacefbf341de651), de RPMRender (Sketchfab Standard).
- [Kawasaki Ninja H2R](https://sketchfab.com/3d-models/none-2c2e5e2b36164fa69ba40b9d3be6ef4c), de SYLVU! (CC BY 4.0).
