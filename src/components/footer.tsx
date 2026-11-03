"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Mail } from "lucide-react";
import Button from "./button";

type FooterColumn = {
  title: string;
  links: { label: string; href: string }[];
};

// Same idea as the Navbar: routes that don't exist yet open the 404 page
const COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "My Garage", href: "/garage" },
      { label: "Discover", href: "/discover" },
      { label: "Dream Garage", href: "/dream-garage" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Feed", href: "/feed" },
      { label: "Groups", href: "/groups" },
      { label: "Q&A", href: "/questions" },
    ],
  },
  {
    title: "Shop",
    links: [
      { label: "Parts", href: "/shop" },
      { label: "Orders", href: "/orders" },
      { label: "Sell with us", href: "/sell" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Help", href: "/help" },
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

export function Footer() {
  const router = useRouter();

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // There is no newsletter yet: the button opens the 404 page
    router.push("/subscribe");
  }

  return (
    <footer className="glow border-t border-base-300 bg-base-200 px-4 py-10 lg:px-14">
      <div className="mx-auto grid max-w-392 grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,320px)_repeat(4,minmax(0,1fr))] lg:gap-8">
        {/* On mobile the brand block takes the full row and the link columns go two by two */}
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <Link href="/feed" aria-label="Speek home" className="w-fit">
            <Image src="/images/speek-logo.svg" alt="" width={128} height={18} className="h-auto w-32" />
          </Link>
          <p className="text-xs tracking-[0.04em] text-base-content/70 uppercase">Your build. Your people. Your parts.</p>

          <form onSubmit={handleSubscribe} className="flex items-center gap-2 rounded-box bg-base-content/6 p-1.5 pl-4">
            <Mail className="size-4 shrink-0 text-base-content/70" strokeWidth={1.75} aria-hidden="true" />
            <input
              type="email"
              name="email"
              aria-label="Email for build updates"
              placeholder="Get build updates by email"
              className="min-w-0 grow bg-transparent text-sm placeholder:text-base-content/60 focus:outline-none"
            />
            <Button type="submit" size="sm">
              Subscribe
            </Button>
          </form>
        </div>

        {COLUMNS.map((column, index) => (
          // On mobile the right column (Community, Company) moves a bit right so both halves look even
          <nav
            key={column.title}
            aria-label={column.title}
            className={`flex flex-col gap-3 ${index % 2 === 1 ? "pl-8 lg:pl-0" : ""}`}
          >
            <p className="text-xs font-semibold tracking-[0.14em] text-base-content/70 uppercase">{column.title}</p>
            {column.links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                prefetch={false}
                className="w-fit text-sm text-base-content/85 transition hover:text-base-content hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      {/* Legal line at the very bottom, as most footers have */}
      <p className="mx-auto mt-10 max-w-392 border-t border-base-300 pt-6 text-xs text-base-content/60">
        © 2026 Speek. All rights reserved.
      </p>
    </footer>
  );
}
