"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useScrollFrame } from "../hooks/useScrollFrame";
import LandingStyles from "./landing/LandingStyles";

type HeroSectionProps = {
  /** Buttons on the right: "Create account / Log in" on the landing, "Go to my garage / New post" on the home */
  actions: ReactNode;
  /** The home sits inside the app layout (with its own padding), so it breaks out to full width */
  fullBleed?: boolean;
};

const SLOGAN = ["Your ride", "Your people", "Your parts"];
// Part of the video (0 to 1) when each slogan word lights up
const SLOGAN_AT = [0.12, 0.4, 0.68];
const INTRO_MS = 3000;

type Phase = "intro" | "film" | "end";

// Hero sequence: SPEEK lights up in white for 3 s and fades out, then videospeek.mp4 plays while
// "Your ride · Your people · Your parts" appears word by word, and at the end SPEEK comes back in glowing red.
// After that, the cursor (or a tap) plays the film again. The layers move at different speeds while scrolling
export default function HeroSection({ actions, fullBleed = false }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [words, setWords] = useState(0);

  // Parallax: --hero-y is how many px the hero has scrolled
  const sectionRef = useScrollFrame<HTMLElement>((box, section) => {
    section.style.setProperty("--hero-y", String(Math.max(0, -box.top)));
  });

  function finish() {
    setPhase("end");
    setWords(SLOGAN.length);
  }

  function playFilm() {
    const video = videoRef.current;
    if (!video) return finish();
    video.currentTime = 0;
    setWords(0);
    setPhase("film");
    video.play().catch(finish);
  }

  // SPEEK intro, then the film. People who ask for less motion see the final state directly
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(reduced ? finish : playFilm, reduced ? 0 : INTRO_MS);
    return () => window.clearTimeout(timer);
    // Runs once, when the hero appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video?.duration) return;
    const progress = video.currentTime / video.duration;
    setWords(SLOGAN_AT.filter((at) => progress >= at).length);
  }

  function replay() {
    if (phase === "end" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) playFilm();
  }

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType === "mouse") replay();
  }

  function handleTap(event: MouseEvent) {
    // Taps on the buttons and links keep working as usual
    if (!(event.target as HTMLElement).closest("a, button")) replay();
  }

  return (
    <section
      ref={sectionRef}
      onPointerEnter={handlePointerEnter}
      onClick={handleTap}
      className={`relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden lg:h-[min(100svh,1117px)] ${
        fullBleed ? "-mt-10 w-screen ml-[calc(50%-50vw)]" : ""
      }`}
    >
      <LandingStyles />

      {/* Video layer moves at 0.6x */}
      <div className="absolute inset-0 -z-30 will-change-transform" style={{ transform: "translate3d(0, calc(var(--hero-y, 0) * 0.4px), 0)" }}>
        <Image src="/images/landing/hero-video-poster.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <video
          ref={videoRef}
          src="/videos/videospeek.mp4"
          poster="/images/landing/hero-video-poster.jpg"
          muted
          playsInline
          preload="auto"
          aria-hidden
          onTimeUpdate={handleTimeUpdate}
          onEnded={finish}
          onError={finish}
          className="absolute inset-0 size-full object-cover motion-reduce:hidden"
        />
      </div>

      {/* Darker while SPEEK is on screen, so the letters shine */}
      <span
        aria-hidden
        className={`absolute inset-0 -z-20 bg-base-100 transition-opacity duration-1000 ${phase === "film" ? "opacity-0" : "opacity-55"}`}
      />

      {/* Slogan (always on top) and SPEEK, a bit slower than the scroll (0.4x) */}
      <div className="absolute inset-x-0 top-[17%] -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--hero-y, 0) * 0.6px), 0)" }}>
        <div className="flex flex-col items-center gap-6 px-4 text-center">
          <p className="flex flex-wrap justify-center gap-x-3 text-[11px] tracking-[0.4em] text-base-content/80 uppercase lg:text-xs">
            {SLOGAN.map((word, index) => (
              <span
                key={word}
                className={`transition-[opacity,filter] duration-700 ${index < words ? "opacity-100 blur-0" : "opacity-0 blur-sm"}`}
              >
                {index > 0 && <span className="mr-3">·</span>}
                {word}
              </span>
            ))}
          </p>

          <div aria-hidden className="relative font-display text-[clamp(96px,22vw,300px)] leading-none font-bold tracking-[0.25em]">
            {/* White, at the start */}
            <p className={`speek-light-white transition-opacity duration-700 ${phase === "intro" ? "speek-light-in opacity-100" : "opacity-0"}`}>SPEEK</p>
            {/* Glowing red, at the end */}
            {phase === "end" && <p className="speek-light-red speek-pulse absolute inset-0">SPEEK</p>}
          </div>
        </div>
      </div>

      {/* Fades: the hero ends in the page colour, so there is no cut before the next section */}
      <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-base-100/70 via-transparent to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-b from-transparent via-base-100/70 to-base-100" />

      <h1 className="sr-only">Speek, the garage for car and motorbike people. Your ride, your people, your parts.</h1>

      <div className="relative mx-auto flex w-full max-w-392 justify-end px-5 pb-10 lg:px-14 lg:pb-14">
        <div className="flex items-center gap-3">{actions}</div>
      </div>
    </section>
  );
}
