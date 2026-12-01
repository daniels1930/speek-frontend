"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Car, Heart, Motorbike, User } from "lucide-react";
import UserProfileLink from "@/components/UserProfileLink";
import type { ShowcaseCardData } from "../types";

type ShowcaseCardProps = {
  card: ShowcaseCardData;
  index: number;
  /** Grid area and height, given by the bento layout */
  className?: string;
  /** Red version of the Figma (one card per section) */
  isHighlighted?: boolean;
};

// Figma "Fade" layer of the card, plus the red one of the highlighted card
const FADE = "linear-gradient(to bottom, rgb(6 6 8 / 0.45) 0%, rgb(6 6 8 / 0) 30%, rgb(6 6 8 / 0.15) 55%, rgb(6 6 8 / 0.92) 100%)";
const RED_FADE = "linear-gradient(to bottom, rgb(232 0 28 / 0) 35%, rgb(232 0 28 / 0.78) 100%)";

// Figma card (01 · Home): photo, number + type badge on top and a glass "Info" panel with the details
export default function ShowcaseCard({ card, index, className = "", isHighlighted = false }: ShowcaseCardProps) {
  // Seed photos point to example domains that do not exist: if the photo fails, use the Figma one
  const [photo, setPhoto] = useState(card.photo || card.fallbackPhoto);

  // The <img> can fail before React is ready (then onError never runs), so the browser also tests the photo here
  useEffect(() => {
    if (!card.photo) return;
    const probe = new window.Image();
    probe.onerror = () => setPhoto(card.fallbackPhoto);
    probe.src = card.photo;
    return () => {
      probe.onerror = null;
    };
  }, [card.photo, card.fallbackPhoto]);
  const isMoto = card.type === "moto";
  const TypeIcon = isMoto ? Motorbike : Car;

  return (
    <article
      className={`group relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border px-3 pt-4 pb-3 transition ${
        isHighlighted ? "border-primary" : "border-base-300 hover:border-white/20"
      } ${className}`}
    >
      <Link
        href={card.href}
        aria-label={`View ${card.title}`}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      />
      <Image
        src={photo}
        alt={card.title}
        fill
        sizes="(min-width: 1024px) 40vw, 100vw"
        // Backend photos load straight from their host, like the probe above
        unoptimized={photo.startsWith("http")}
        onError={() => setPhoto(card.fallbackPhoto)}
        className="-z-10 object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute inset-0 -z-10" style={{ background: isHighlighted ? `${FADE}, ${RED_FADE}` : FADE }} />

      <span className="pointer-events-none relative z-10 flex items-center justify-between px-1.5">
        <span className="font-display text-xl leading-none font-bold italic">{String(index + 1).padStart(2, "0")}</span>
        <span className="flex h-6 items-center gap-1 rounded-[2px] bg-base-content/24 px-2 text-xs font-semibold tracking-[0.08em] uppercase">
          <TypeIcon aria-hidden size={16} />
          {isMoto ? "Motorcycle" : "Car"}
        </span>
      </span>

      {/* Glass panel of the Figma: dark 28% + white 6%, 24 px blur and a light border */}
      <span className="pointer-events-none relative z-10 flex flex-col gap-1.5 rounded-xl border border-white/12 bg-[linear-gradient(rgb(255_255_255/0.06),rgb(255_255_255/0.06)),rgb(15_15_20/0.28)] px-4 pt-3.5 pb-3.5 backdrop-blur-[24px]">
        <span className="font-display text-2xl leading-tight font-semibold uppercase lg:text-[32px] lg:leading-10">{card.title}</span>
        <span className="text-sm text-base-content/70">{card.subtitle}</span>
        <span className="mt-1.5 flex items-end justify-between gap-4">
          <span className="flex flex-col gap-2">
            {card.highlight && (
              <span className={`font-display text-[13px] font-medium tracking-[0.04em] uppercase ${isHighlighted ? "text-base-content" : "text-primary"}`}>
                {card.highlight}
              </span>
            )}
            {card.userId ? (
              <UserProfileLink
                userId={card.userId}
                className="pointer-events-auto relative z-20 flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-base-content/70 hover:underline"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-base-300">
                  <User aria-hidden size={16} className="text-base-content/70" />
                </span>
                @{card.username}
              </UserProfileLink>
            ) : (
              <span className="flex items-center gap-2 text-xs font-medium tracking-[0.01em] text-base-content/70">
                <span className="flex size-6 items-center justify-center rounded-full bg-base-300">
                  <User aria-hidden size={16} className="text-base-content/70" />
                </span>
                @{card.username}
              </span>
            )}
          </span>
          <span className="flex h-9 items-center gap-1 px-2 text-sm text-base-content/70" aria-label={`${card.likes} likes`}>
            <Heart aria-hidden size={20} />
            {card.likes}
          </span>
        </span>
      </span>
    </article>
  );
}
