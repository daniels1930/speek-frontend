"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { SECTION } from "../HomeSections";

// Figma photos of the community builds (original size, exported from the Figma)
const CARS = [
  { name: "M4 Competition · 2021", mods: "12 mods", photo: "/images/landing/m4.jpg" },
  { name: "Mustang GT · 2019", mods: "11 mods", photo: "/images/landing/mustang.jpg" },
  { name: "911 GT3 · 2022", mods: "9 mods", photo: "/images/landing/gt3.jpg" },
  { name: "R8 V10 · 2020", mods: "5 mods", photo: "/images/landing/r8.jpg" },
  { name: "M3 · 2021", mods: "6 mods", photo: "/images/landing/m3.jpg" },
];

/** Position of a card around the active one: 0 = front, -1/1 = next to it, -2/2 = at the back */
function offsetFromActive(index: number, active: number) {
  let offset = (index - active) % CARS.length;
  if (offset > CARS.length / 2) offset -= CARS.length;
  if (offset < -CARS.length / 2) offset += CARS.length;
  return offset;
}

// Each step back the card moves aside, goes deeper, turns towards the centre, gets smaller and blurrier
function cardTransform(offset: number) {
  const distance = Math.abs(offset);
  return `translateX(calc(${offset} * var(--step))) translateZ(${-distance * 240}px) rotateY(${-offset * 24}deg) scale(${1 - distance * 0.2})`;
}

// Figma Landing v2 · Straight from the garage: 3D carousel (reference: helmets one in front, the rest behind).
// Cards are black & white and show their colour on hover; it turns by itself every 3 s and pauses under the cursor
export default function CarCarousel() {
  const [active, setActive] = useState(2);
  const paused = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!paused.current) setActive((current) => (current + 1) % CARS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const move = (delta: number) => setActive((current) => (current + delta + CARS.length) % CARS.length);

  return (
    <section className="flex flex-col gap-10 overflow-hidden pt-40 pb-16 lg:pt-56" aria-roledescription="carousel" aria-label="Builds from the community">
      <div className={`${SECTION} flex flex-col items-center gap-2 text-center`}>
        <h2 className="font-display text-4xl font-bold uppercase italic lg:text-[72px] lg:leading-none">
          Straight from the garage<span className="text-primary">.</span>
        </h2>
        <p className="text-xl font-light text-base-content/55">Builds riders are showing this week</p>
      </div>

      <div
        className="relative mx-auto flex w-full max-w-392 items-center justify-center [--card:220px] [--step:190px] [perspective:1600px] sm:[--card:280px] sm:[--step:300px] lg:[--card:340px] lg:[--step:400px]"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
      >
        <ul className="relative h-[calc(var(--card)*470/340+56px)] w-(--card) [transform-style:preserve-3d]">
          {CARS.map((car, index) => {
            const offset = offsetFromActive(index, active);
            const isFront = offset === 0;
            return (
              <li
                key={car.name}
                aria-hidden={!isFront}
                className="absolute inset-0 transition-[transform,opacity,filter] duration-700 ease-out motion-reduce:transition-none"
                style={{
                  transform: cardTransform(offset),
                  zIndex: 10 - Math.abs(offset),
                  opacity: Math.abs(offset) > 2 ? 0 : 1 - Math.abs(offset) * 0.15,
                  filter: isFront ? "none" : `blur(${Math.abs(offset) * 2.5}px)`,
                }}
              >
                <Link
                  href={isFront ? "/register" : "#"}
                  tabIndex={isFront ? undefined : -1}
                  onClick={(event) => {
                    // A card at the back comes to the front instead of opening
                    if (!isFront) {
                      event.preventDefault();
                      setActive(index);
                    }
                  }}
                  className="group flex flex-col gap-4 transition-transform duration-500 ease-out hover:-translate-y-5 motion-reduce:hover:translate-y-0"
                >
                  <span className="relative block aspect-[340/470] overflow-hidden rounded-selector shadow-[0_30px_60px_rgb(0_0_0/0.6)] transition-shadow duration-500 group-hover:shadow-[0_50px_80px_rgb(0_0_0/0.75)]">
                    <Image
                      src={car.photo}
                      alt={car.name}
                      fill
                      sizes="(min-width: 1024px) 340px, 280px"
                      className="object-cover brightness-90 grayscale transition-[filter] duration-500 group-hover:brightness-100 group-hover:grayscale-0"
                    />
                  </span>
                  <span className={`flex items-center justify-between gap-3 transition-opacity duration-500 ${isFront ? "opacity-100" : "opacity-0"}`}>
                    <span className="flex items-center gap-2.5 font-display text-lg font-semibold">
                      {car.name}
                      <span className="flex size-[22px] items-center justify-center rounded-full bg-primary text-primary-content">
                        <Plus aria-hidden size={14} strokeWidth={2.5} />
                      </span>
                    </span>
                    <span className="text-sm text-base-content/60">{car.mods}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <button type="button" onClick={() => move(-1)} aria-label="Previous build" className="absolute left-5 z-20 hidden size-12 sm:flex cursor-pointer items-center justify-center rounded-full border border-white/15 bg-base-100/50 backdrop-blur hover:bg-base-200 lg:left-14">
          <ChevronLeft aria-hidden size={20} />
        </button>
        <button type="button" onClick={() => move(1)} aria-label="Next build" className="absolute right-5 z-20 hidden size-12 sm:flex cursor-pointer items-center justify-center rounded-full border border-white/15 bg-base-100/50 backdrop-blur hover:bg-base-200 lg:right-14">
          <ChevronRight aria-hidden size={20} />
        </button>
      </div>

      <div className="flex justify-center gap-2.5" aria-hidden>
        {CARS.map((car, index) => (
          <span key={car.name} className={`h-2 rounded-full transition-all duration-500 ${index === active ? "w-8 bg-primary" : "w-2 bg-base-content/25"}`} />
        ))}
      </div>
    </section>
  );
}
