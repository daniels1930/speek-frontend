import type { NavLink } from "@/components";

// Enlaces principales de la barra. El activo se calcula con la URL, no se escribe aquí
export const NAV_LINKS: NavLink[] = [
  { label: "Discover", href: "/discover" },
  { label: "Community", href: "/feed" },
  { label: "Groups", href: "/groups" },
  { label: "My Garage", href: "/garage" },
  { label: "Shop", href: "/shop" },
];
