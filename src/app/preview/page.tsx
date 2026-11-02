"use client";

import BuildCard from "@/features/feed/components/BuildCard";
import VehicleCard from "@/features/feed/components/VehicleCard";
import type { BuildSummary, VehicleSummary } from "@/features/feed/types";

const MOCK_VEHICLES: VehicleSummary[] = [
  {
    id: "1",
    name: "Z34 Street",
    type: "carro",
    brand: "Nissan",
    model: "370Z",
    generation: "Z34",
    year: 2019,
    motor: "3.7L V6",
    potence: "332 HP",
    torque: "270 LB-FT",
    transmission: "6MT",
    traction: "RWD",
    photo: null,
    user: {
      id: "10",
      name: "Juan Pérez",
      username: "juanp",
      picture: null,
    },
    stage: "Stage 2",
    mods_count: 14,
    city: "Medellín",
    likes_count: 128,
  },
  {
    id: "2",
    name: "Dark Knight",
    type: "moto",
    brand: "Yamaha",
    model: "MT-09",
    generation: "SP",
    year: 2023,
    motor: "890cc CP3",
    potence: "119 HP",
    torque: "69 LB-FT",
    transmission: "6MT",
    traction: null,
    photo: "https://picsum.photos/seed/mt09/800/600",
    user: {
      id: "11",
      name: "Camila Restrepo",
      username: "cami_rider",
      picture: "https://picsum.photos/seed/user11/100/100",
    },
    stage: "Stage 1",
    mods_count: 8,
    city: "Bogotá",
    saves_count: 94,
  },
];

const MOCK_BUILDS: BuildSummary[] = [
  {
    id: "101",
    name: "Kuro",
    type: "carro",
    brand: "Toyota",
    model: "Supra",
    generation: "MK4",
    year: 1997,
    photo: null,
    user: {
      id: "20",
      name: "Carlos Hernández",
      username: "kuro_garage",
      picture: null,
    },
    installed_count: 21,
    modifications_count: 23,
    likes_count: 2400,
    comments_count: 85,
  },
  {
    id: "102",
    name: "Akira Project",
    type: "moto",
    brand: "Ducati",
    model: "Panigale",
    generation: "V4 S",
    year: 2022,
    photo: "https://picsum.photos/seed/panigale/800/600",
    user: {
      id: "21",
      name: "Mateo Gómez",
      username: "mateo_v4",
      picture: "https://picsum.photos/seed/user21/100/100",
    },
    modifications: [
      { id: "m1", status: "installed" },
      { id: "m2", status: "installed" },
      { id: "m3", status: "installed" },
      { id: "m4", status: "planned" },
    ],
    likes_count: 860,
    comments_count: 42,
  },
];

// Página de previsualización de tarjetas de Discover (no se sube al commit)
export default function PreviewPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 p-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Featured (VehicleCard - 4 columnas)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MOCK_VEHICLES.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onFollow={() => {}}
              onOpen={() => {}}
            />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Popular Builds (BuildCard - 3 columnas)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_BUILDS.map((build, index) => (
            <BuildCard
              key={build.id}
              build={build}
              rank={index + 1}
              onOpen={() => {}}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
