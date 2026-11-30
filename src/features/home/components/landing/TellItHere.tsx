"use client";

import Image from "next/image";
import { offsetFromCentre, useScrollFrame } from "../../hooks/useScrollFrame";

// Figma Landing v2 · Tell it here: giant translucent STORY letters over the red car (the car shows through them),
// the photo melts into the page with a radial fade and moves a little slower than the scroll (0.85x)
export default function TellItHere() {
  const imageRef = useScrollFrame<HTMLDivElement>((_, element) => {
    const box = element.parentElement?.getBoundingClientRect();
    if (box) element.style.transform = `translate3d(0, ${(-0.15 * offsetFromCentre(box)).toFixed(1)}px, 0)`;
  });

  return (
    <section className="relative isolate flex min-h-[640px] flex-col items-center justify-end overflow-hidden px-5 pb-16 text-center lg:min-h-[900px] lg:pb-20">
      <div ref={imageRef} className="speek-fade-radial absolute inset-x-0 top-0 -z-20 mx-auto h-[85%] max-w-[1100px] will-change-transform">
        <Image src="/images/landing/story-car.jpg" alt="Red sports car in a dark studio" fill sizes="(min-width: 1100px) 1100px, 100vw" className="object-cover" />
      </div>

      <p
        aria-hidden
        className="absolute inset-x-0 top-[22%] -z-10 bg-linear-to-b from-white/50 via-white/20 to-white/5 bg-clip-text font-display text-[clamp(120px,24vw,380px)] leading-none font-semibold tracking-[0.2em] text-transparent"
      >
        STORY
      </p>

      <p className="text-xl font-light text-base-content/80 lg:text-[32px]">Every scratch, every mod, every mile has a story.</p>
      <h2 className="mt-3 font-display text-[clamp(56px,9vw,128px)] leading-none font-bold uppercase italic">Tell it here.</h2>
    </section>
  );
}
