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
