"use client";

import { useEffect, useRef, useState } from "react";
import { SECTION } from "../HomeSections";

const LINES = [
  { text: "Marketplace for parts.", red: false },
  { text: "Facebook for groups.", red: false },
  { text: "Instagram for photos.", red: false },
  { text: "Too many tabs.", red: true },
];

// Figma Landing v2 · Manifesto: each line lights up when it reaches the upper part of the screen
export default function Manifesto() {
  const lineRefs = useRef<(HTMLElement | null)[]>([]);
  const [lit, setLit] = useState<boolean[]>(() => LINES.map(() => false).concat(false));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        setLit((current) => {
          const next = [...current];
          for (const entry of entries) {
            const index = lineRefs.current.indexOf(entry.target as HTMLElement);
            // Lit while the line is above 65% of the screen; it dims again if you scroll back up
            if (index >= 0) next[index] = entry.isIntersecting || entry.boundingClientRect.top < 0;
          }
          return next;
        });
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    lineRefs.current.forEach((line) => line && observer.observe(line));
    return () => observer.disconnect();
  }, []);

  const tone = (index: number) =>
    `transition-opacity duration-700 motion-reduce:opacity-100 ${lit[index] ? "opacity-100" : "opacity-[0.16]"}`;

  return (
    <section className={`${SECTION} flex flex-col gap-4 py-24 lg:py-36`}>
      <p className="mb-2 flex items-center gap-3 text-sm font-medium tracking-[0.3em] text-base-content/70 uppercase">
        <span aria-hidden className="size-2 rounded-full bg-primary" />
        Why Speek
      </p>
      <h2 className="flex flex-col font-display text-[clamp(40px,7.4vw,112px)] leading-none font-bold uppercase italic">
        {LINES.map((line, index) => (
          <span
            key={line.text}
            ref={(element) => {
              lineRefs.current[index] = element;
            }}
            className={`${line.red ? "text-primary" : ""} ${tone(index)}`}
          >
            {line.text}
          </span>
        ))}
      </h2>
      <p
        ref={(element) => {
          lineRefs.current[LINES.length] = element;
        }}
        className={`mt-4 font-display text-[clamp(24px,3.7vw,56px)] leading-tight font-bold uppercase italic ${tone(LINES.length)}`}
      >
        Speek puts your whole build <span className="text-primary">in one place.</span>
      </p>
    </section>
  );
}
