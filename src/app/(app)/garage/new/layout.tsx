import type { Metadata } from "next";

// La página es de cliente; el título de la pestaña va aquí
export const metadata: Metadata = { title: "Add vehicle | Speek" };

export default function AddVehicleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
