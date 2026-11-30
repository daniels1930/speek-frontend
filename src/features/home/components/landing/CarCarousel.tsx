"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { SECTION } from "../HomeSections";

// Figma photos of the community builds (the same ones the original landing used)
const CARS = [
  { name: "M4 Competition · 2021", mods: "12 mods", photo: "/images/landing/m4.jpg" },
  { name: "Mustang GT · 2019", mods: "11 mods", photo: "/images/landing/mustang.jpg" },
  { name: "911 GT3 · 2022", mods: "9 mods", photo: "/images/landing/gt3.jpg" },
  { name: "R8 V10 · 2020", mods: "5 mods", photo: "/images/landing/r8.jpg" },
  { name: "M3 · 2021", mods: "6 mods", photo: "/images/landing/m3.jpg" },
];
// Three copies so the track never runs out while it slides
const TRACK = [...CARS, ...CARS, ...CARS];

// Figma Landing v2 · Straight from the garage: tall cards in black & white that show their colour on hover.
// The track moves one card every 3 s, pauses while the cursor is on it and loops without a jump
export default function CarCarousel() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const paused = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (paused.current) return;
      setAnimate(true);
      setIndex((current) => current + 1);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  // After a full lap, jump back to the same picture without animation, so the loop is invisible
  function handleTransitionEnd() {
    if (index >= CARS.length) {
      setAnimate(false);
      setIndex((current) => current - CARS.length);
    }
  }

  return (
    <section className="flex flex-col gap-10 pt-40 pb-10 lg:pt-56" aria-roledescription="carousel" aria-label="Builds from the community">
      <div className={`${SECTION} flex flex-col items-center gap-2 text-center`}>
        <h2 className="font-display text-4xl font-bold uppercase italic lg:text-[72px] lg:leading-none">
          Straight from the garage<span className="text-primary">.</span>
        </h2>
        <p className="text-xl font-light text-base-content/55">Builds riders are showing this week</p>
      </div>

      <div
        className="speek-fade-x overflow-hidden [--card:260px] [--gap:24px] lg:[--card:340px]"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
      >
        <ul
          onTransitionEnd={handleTransitionEnd}
          className={`-ml-24 flex w-max gap-(--gap) ${animate ? "transition-transform duration-700 ease-out" : ""}`}
          style={{ transform: `translate3d(calc(${-index} * (var(--card) + var(--gap))), 0, 0)` }}
        >
          {TRACK.map((car, position) => (
            <li key={`${car.name}-${position}`} className="w-(--card) shrink-0" aria-hidden={position >= CARS.length}>
              <Link href="/register" tabIndex={position >= CARS.length ? -1 : undefined} className="group flex flex-col gap-4">
                <span className="relative block aspect-[340/470] overflow-hidden rounded-selector">
                  <Image
                    src={car.photo}
                    alt={car.name}
                    fill
                    sizes="340px"
                    className="object-cover brightness-90 grayscale transition-[filter,transform] duration-500 group-hover:scale-[1.03] group-hover:brightness-100 group-hover:grayscale-0"
                  />
                </span>
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 font-display text-lg font-semibold text-base-content/70 transition-colors group-hover:text-base-content">
                    {car.name}
                    <span className="flex size-[22px] items-center justify-center rounded-full bg-primary text-primary-content">
                      <Plus aria-hidden size={14} strokeWidth={2.5} />
                    </span>
                  </span>
                  <span className="text-sm text-base-content/60">{car.mods}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
