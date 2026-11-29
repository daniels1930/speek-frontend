import Image from "next/image";
import type { ReactNode } from "react";
import { Play } from "lucide-react";

const CHAPTERS = [
  { label: "Garage", number: "01" },
  { label: "Builds", number: "02" },
  { label: "Community", number: "03" },
];

type HeroSectionProps = {
  /** Buttons on the right: "Create account / Log in" on the landing, "Go to my garage / New post" on the home */
  actions: ReactNode;
  /** The home sits inside the app layout (with its own padding), so it breaks out to full width */
  fullBleed?: boolean;
};

// Figma hero: garage photo, huge SPEEK letters behind the car, and the car cutout on top
export default function HeroSection({ actions, fullBleed = false }: HeroSectionProps) {
  return (
    <section
      className={`relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden lg:h-[min(100svh,1117px)] ${
        fullBleed ? "-mt-10 w-screen ml-[calc(50%-50vw)]" : ""
      }`}
    >
      <Image src="/images/landing/hero-poster.jpg" alt="" fill priority sizes="100vw" className="-z-30 object-cover" />

      {/* SPEEK sits between the photo and the car cutout, so the car looks in front of the letters */}
      <div className="absolute inset-x-0 top-[17%] -z-20 flex flex-col items-center gap-6 px-4 text-center">
        <p className="text-[11px] tracking-[0.4em] text-base-content/70 uppercase">Your ride · Your people · Your parts</p>
        <p
          aria-hidden
          className="bg-linear-to-b from-white via-white/80 to-white/40 bg-clip-text font-display text-[clamp(96px,22vw,300px)] leading-none font-bold tracking-[0.25em] text-transparent"
        >
          SPEEK
        </p>
      </div>
      <Image src="/images/landing/hero-car.png" alt="Black Porsche 911 GT3 in a garage" fill priority sizes="100vw" className="-z-10 object-cover" />

      {/* Fades into the page */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-base-100/70 via-transparent to-base-100" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[radial-gradient(ellipse_at_30%_100%,rgb(120_0_16/0.35),transparent_70%)]" />

      <h1 className="sr-only">Speek, the garage for car and motorbike people</h1>

      <div className="mx-auto flex w-full max-w-392 flex-wrap items-center justify-between gap-6 px-5 pb-10 lg:px-14 lg:pb-14">
        <button type="button" disabled title="Coming soon" className="flex items-center gap-4 text-xs font-semibold tracking-[0.12em] uppercase">
          <span className="flex size-14 items-center justify-center rounded-full border border-white/25 bg-white/5 backdrop-blur">
            <Play aria-hidden size={16} className="fill-current" />
          </span>
          Play film
        </button>

        <ol className="hidden items-center gap-12 md:flex">
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.label} className="flex flex-col items-center gap-1 text-center">
              <span className={`text-[11px] font-semibold tracking-[0.12em] uppercase ${index === 1 ? "text-primary" : ""}`}>
                {chapter.label}
              </span>
              <span className="text-xs text-base-content/60">{chapter.number}</span>
            </li>
          ))}
        </ol>

        <div className="flex items-center gap-3">{actions}</div>
      </div>
    </section>
  );
}
