"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SECTION } from "../HomeSections";

type Box = { title: string; kicker: string; text: string; video?: string; poster: string };

const BOXES: Box[] = [
  { title: "Your garage", kicker: "Vehicle", text: "Photos, specs and the story of your car or motorbike.", video: "/videos/videobox1.mp4", poster: "/images/landing/videobox1-poster.jpg" },
  { title: "Every mod", kicker: "Build", text: "Each part, its cost and date on a timeline anyone can follow.", video: "/videos/videobox2.mp4", poster: "/images/landing/videobox2-poster.jpg" },
  { title: "Riders who get it", kicker: "Community", text: "Follow builds, join groups and talk with people like you.", video: "/videos/videobox3.mp4", poster: "/images/landing/videobox3-poster.jpg" },
  { title: "Parts for you", kicker: "Shop", text: "Find the parts your next mod needs without leaving Speek.", video: "/videos/videobox4.mp4", poster: "/images/landing/videobox4-poster.jpg" },
];

// The video plays only while the box is on screen (saves battery), and never for people who ask for less motion
function BoxVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 size-full object-cover" />;
}

// Figma Landing v2 · Garage: four tall boxes that play the box videos in a loop.
// On hover the border lights up ("Let me glow") and the arrow moves
export default function GarageBoxes() {
  return (
    <section className={`${SECTION} flex flex-col gap-12 pt-28 lg:pt-44`}>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-4xl font-bold uppercase italic lg:text-[64px] lg:leading-none">One garage. Every rider.</h2>
        <p className="text-2xl font-light text-base-content/55">Four things, one place</p>
      </div>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
        {BOXES.map((box) => (
          <li key={box.kicker}>
            <Link
              href="/register"
              className="speek-glow group relative flex aspect-[362/640] flex-col justify-between overflow-hidden rounded-selector bg-base-200 lg:aspect-[362/940]"
            >
              {box.video ? (
                <BoxVideo src={box.video} poster={box.poster} />
              ) : (
                <Image src={box.poster} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              )}
              <span aria-hidden className="absolute inset-0 bg-linear-to-b from-base-100/85 via-base-100/10 via-40% to-base-100/80" />

              <div className="relative flex items-start justify-between gap-4 p-7">
                <h3 className="max-w-[10ch] font-display text-[clamp(28px,2.6vw,40px)] leading-none font-bold italic">{box.title}</h3>
                <ArrowUpRight aria-hidden size={36} strokeWidth={1.75} className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
              <div className="relative flex flex-col gap-2 p-7">
                <p className="text-sm font-medium tracking-[0.3em] text-primary uppercase">{box.kicker}</p>
                <p className="text-base text-base-content/75">{box.text}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
