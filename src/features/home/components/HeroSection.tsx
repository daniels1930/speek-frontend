"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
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

// Figma hero: videolanding.mp4 plays once (muted). When it ends, the huge SPEEK letters and the car cutout
// (the video's last frame) fade in, so the car looks in front of the letters. "Play film" plays it again
export default function HeroSection({ actions, fullBleed = false }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // People who ask for less motion see the final frame directly (motion-reduce classes below)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // If the browser blocks autoplay (for example, battery saver), show the final frame
    video.play().catch(() => setPlaying(false));
  }, []);

  function playFilm() {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setPlaying(true);
    video.play().catch(() => setPlaying(false));
  }

  const finalFrame = `transition-opacity duration-700 ${playing ? "opacity-0 motion-reduce:opacity-100" : "opacity-100"}`;

  return (
    <section
      className={`relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden lg:h-[min(100svh,1117px)] ${
        fullBleed ? "-mt-10 w-screen ml-[calc(50%-50vw)]" : ""
      }`}
    >
      <Image src="/images/landing/hero-poster.jpg" alt="" fill priority sizes="100vw" className="-z-40 object-cover" />
      <video
        ref={videoRef}
        src="/videos/videolanding.mp4"
        poster="/images/landing/hero-poster.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
        className="absolute inset-0 -z-30 size-full object-cover motion-reduce:hidden"
      />

      {/* SPEEK sits between the photo and the car cutout, so the car looks in front of the letters */}
      <div className={`absolute inset-x-0 top-[17%] -z-20 flex ${finalFrame} flex-col items-center gap-6 px-4 text-center`}>
        <p className="text-[11px] tracking-[0.4em] text-base-content/70 uppercase">Your ride · Your people · Your parts</p>
        <p
          aria-hidden
          className="bg-linear-to-b from-white via-white/80 to-white/40 bg-clip-text font-display text-[clamp(96px,22vw,300px)] leading-none font-bold tracking-[0.25em] text-transparent"
        >
          SPEEK
        </p>
      </div>
      <Image src="/images/landing/hero-car.png" alt="Black Porsche 911 GT3 in a garage" fill priority sizes="100vw" className={`-z-10 object-cover ${finalFrame}`} />

      {/* Fades into the page */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-base-100/70 via-transparent to-base-100" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[radial-gradient(ellipse_at_30%_100%,rgb(120_0_16/0.35),transparent_70%)]" />

      <h1 className="sr-only">Speek, the garage for car and motorbike people</h1>

      <div className="mx-auto flex w-full max-w-392 flex-wrap items-center justify-between gap-6 px-5 pb-10 lg:px-14 lg:pb-14">
        <button type="button" onClick={playFilm} disabled={playing} className="flex items-center gap-4 disabled:opacity-60 motion-reduce:hidden text-xs font-semibold tracking-[0.12em] uppercase">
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
