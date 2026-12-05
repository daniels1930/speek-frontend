<p align="center">
  <img src="docs/readme/banner.png" alt="Speek" width="100%"/>
</p>

<h1 align="center">Speek</h1>

<p align="center">
  <a href="https://frontend-speek-262.vercel.app"><b>Live demo</b></a> ·
  <a href="https://github.com/daniels1930/speek-backend"><b>Backend</b></a> ·
  <a href="https://www.figma.com/design/osb6wRrCrfrmdcGBJdHQ6W/Speek"><b>Figma</b></a>
</p>

> Your ride · Your people · Your parts

---

## Overview

Car and motorcycle lovers don't have one place to find vehicle info, connect with people who share their passion or buy parts to modify their ride. Today they jump between Marketplace, Facebook and Instagram to do things that should live in a single platform.

**Speek** brings it together: owners document how their build evolves, share it with a community that actually gets it, and find the parts they need, all in one place.

<p align="center">
  <img src="docs/readme/screens.png" alt="Speek screens" width="100%"/>
</p>

## How it works

Everything revolves around four things:

| | |
|---|---|
| **Vehicle** | Add your car or bike to your garage, with its specs, photos and a 3D banner painted in its color |
| **Build** | Log every modification, planned or installed, with before and after photos |
| **Community** | Post, comment, join groups, ask questions about a vehicle and save the ones you love in your Dream Garage |
| **Shop** | Find parts, see which builds use them, add them to the cart and order |

<p align="center">
  <img src="docs/readme/build.gif" alt="Build page" width="100%"/>
</p>

## Architecture

```mermaid
flowchart LR
    U[User] --> F[Next.js frontend<br/>Vercel]
    F -->|REST + JWT| B[NestJS API<br/>Railway]
    B --> D[(PostgreSQL)]
```

This repo is the **frontend**. It talks to the [backend](https://github.com/daniels1930/speek-backend), which holds the users, vehicles, posts and orders.

## Built with

Next.js · React · TypeScript · Tailwind CSS · daisyUI · Zustand · Three.js · Playwright

<details>
<summary><b>Run it locally</b></summary>

<br/>

You need Node.js 20+ and the [backend](https://github.com/daniels1930/speek-backend) running (or the production API).

```bash
git clone https://github.com/daniels1930/speek-frontend.git
cd speek-frontend
npm install
cp .env.example .env.local
npm run dev
```

It opens at `http://localhost:3001`. Set `NEXT_PUBLIC_API_URL` in `.env.local` to point at the backend.

</details>

## Team

Made by Supercoderosos as a university project.

| | |
|---|---|
| **Daniels** | Garage, build, questions, Dream Garage, Playwright and deploy |
| **Paula** | Landing, home, accounts, profiles and admin |
| **Diana** | Feed, Discover and groups |
| **Sofía** | Session, shop, notifications and settings |

## Credits

3D models used in the build banner:

- [Chevrolet Corvette C8 Z06](https://sketchfab.com/3d-models/chevrolet-corvette-c8-z06-performance-package-2e8fa3f002974a689cacefbf341de651) by RPMRender (Sketchfab Standard)
- [Kawasaki Ninja H2R](https://sketchfab.com/3d-models/none-2c2e5e2b36164fa69ba40b9d3be6ef4c) by SYLVU! (CC BY 4.0)

<p align="center">
  <img src="docs/readme/closing.png" alt="Speek" width="100%"/>
</p>
