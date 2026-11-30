"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { SECTION } from "../HomeSections";

const STATS = [
  { value: 12, decimals: 0, suffix: "K+", label: "Riders", text: "Sharing their builds every day." },
  { value: 3.4, decimals: 1, suffix: "K", label: "Builds", text: "Every mod, logged and visible." },
  { value: 40, decimals: 0, suffix: "+", label: "Groups", text: "From track days to daily rides." },
];

// Counts from 0 to the value the first time the numbers appear on screen
function useCountUp(duration = 1400) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setProgress(1 - (1 - t) ** 3);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        setProgress(0);
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [duration]);

  return { ref, progress };
}

// Figma Landing v2 · About us: centred copy and a band with big metallic numbers split by thin dividers
export default function AboutStats() {
  const { ref, progress } = useCountUp();

  return (
    <section className={`${SECTION} flex flex-col items-center gap-16 py-24 lg:py-32`}>
      <div className="flex max-w-[620px] flex-col items-center gap-4 text-center">
        <h2 className="font-display text-5xl font-bold uppercase italic lg:text-[64px] lg:leading-none">About us</h2>
        <p className="text-lg text-base-content/70">
          Speek is the digital garage for car and motorbike people. Log every mod, show your build and meet riders who get it.
        </p>
      </div>

      <div ref={ref} className="flex w-full flex-col items-stretch border-y border-base-content/8 bg-base-content/2 py-14 md:flex-row md:items-center">
        {STATS.map((stat, index) => (
          <Fragment key={stat.label}>
            {index > 0 && <span aria-hidden className="mx-auto my-8 h-px w-24 bg-base-content/15 md:my-0 md:h-48 md:w-px" />}
            <div className="flex flex-1 flex-col items-center gap-2 text-center">
              <p className="bg-linear-to-b from-white via-[#c7c7d1] to-[#61616b] bg-clip-text font-display text-[clamp(88px,10vw,168px)] leading-none font-semibold tracking-[-0.02em] text-transparent tabular-nums">
                {(stat.value * progress).toFixed(stat.decimals)}
                {stat.suffix}
              </p>
              <p className="font-display text-[28px] font-medium tracking-[0.12em] text-base-content/90 uppercase">{stat.label}</p>
              <p className="text-[15px] text-base-content/60">{stat.text}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
