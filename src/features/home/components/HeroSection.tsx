"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useScrollFrame } from "../hooks/useScrollFrame";

type HeroSectionProps = {
  /** Buttons on the right: "Create account / Log in" on the landing, "Go to my garage / New post" on the home */
  actions: ReactNode;
  /** The home sits inside the app layout (with its own padding), so it breaks out to full width */
  fullBleed?: boolean;
};

// Figma hero: SPEEK letters behind the car cutout (cut out of the video's last frame, which is also the background). No "Play film" button: the video
// (videospeek.mp4) plays when the cursor enters the hero or when someone taps it, and the layers move at different
// speeds while scrolling (parallax)
export default function HeroSection({ actions, fullBleed = false }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Parallax: --hero-y is how many px the hero has scrolled, --hero-p the same from 0 to 1
  const sectionRef = useScrollFrame<HTMLElement>((box, section) => {
    const scrolled = Math.max(0, -box.top);
    section.style.setProperty("--hero-y", String(scrolled));
    section.style.setProperty("--hero-p", String(Math.min(1, scrolled / box.height)));
  });

  function playFilm() {
    const video = videoRef.current;
    if (!video || playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.currentTime = 0;
    setPlaying(true);
    video.play().catch(() => setPlaying(false));
  }

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType === "mouse") playFilm();
  }

  function handleTap(event: MouseEvent) {
    // Taps on the buttons and links keep working as usual
    if (!(event.target as HTMLElement).closest("a, button")) playFilm();
  }

  const finalFrame = `transition-opacity duration-700 ${playing ? "opacity-0" : "opacity-100"}`;

  return (
    <section
      ref={sectionRef}
      onPointerEnter={handlePointerEnter}
      onClick={handleTap}
      className={`relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden lg:h-[min(100svh,1117px)] ${
        fullBleed ? "-mt-10 w-screen ml-[calc(50%-50vw)]" : ""
      }`}
    >
      {/* Video layer moves at 0.6x */}
      <div className="absolute inset-0 -z-30 will-change-transform" style={{ transform: "translate3d(0, calc(var(--hero-y, 0) * 0.4px), 0)" }}>
        <Image src="/images/landing/hero-lambo-poster.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <video
          ref={videoRef}
          src="/videos/videospeek.mp4"
          poster="/images/landing/hero-lambo-poster.jpg"
          muted
          playsInline
          preload="metadata"
          aria-hidden
          onEnded={() => setPlaying(false)}
          onError={() => setPlaying(false)}
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
        />
      </div>

      {/* SPEEK sits between the video and the car cutout and moves slower (0.4x), so the car looks in front */}
      <div className="absolute inset-x-0 top-[17%] -z-20 will-change-transform" style={{ transform: "translate3d(0, calc(var(--hero-y, 0) * 0.6px), 0)" }}>
        <div className={`flex flex-col items-center gap-6 px-4 text-center ${finalFrame}`}>
          <p className="text-[11px] tracking-[0.4em] text-base-content/70 uppercase">Your ride · Your people · Your parts</p>
          <p
            aria-hidden
            className="bg-linear-to-b from-white via-white/80 to-white/40 bg-clip-text font-display text-[clamp(96px,22vw,300px)] leading-none font-bold tracking-[0.25em] text-transparent"
          >
            SPEEK
          </p>
        </div>
      </div>

      {/* Car cutout moves faster (1.15x) and grows a little */}
      <div className="absolute inset-0 -z-10 origin-bottom will-change-transform"
        style={{ transform: "translate3d(0, calc(var(--hero-y, 0) * -0.15px), 0) scale(calc(1 + var(--hero-p, 0) * 0.08))" }}>
        <Image
          src="/images/landing/hero-lambo.png"
          alt="Red Lamborghini at night, seen from behind"
          fill
          priority
          sizes="100vw"
          className={`object-cover ${finalFrame}`}
        />
      </div>

      {/* Fades: the hero ends in the page colour, so there is no cut before the next section */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-base-100/70 via-transparent to-transparent" />
      <span aria-hidden className="absolute inset-x-0 bottom-[10%] -z-10 h-1/3 bg-[radial-gradient(ellipse_at_30%_100%,rgb(120_0_16/0.3),transparent_70%)]" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-b from-transparent via-base-100/70 to-base-100" />

      <h1 className="sr-only">Speek, the garage for car and motorbike people</h1>

      <div className="relative mx-auto flex w-full max-w-392 justify-end px-5 pb-10 lg:px-14 lg:pb-14">
        <div className="flex items-center gap-3">{actions}</div>
      </div>
    </section>
  );
}
