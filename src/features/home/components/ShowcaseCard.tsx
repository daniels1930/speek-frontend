"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Car, Heart, Motorbike, User } from "lucide-react";
import type { ShowcaseCardData } from "../types";

type ShowcaseCardProps = {
  card: ShowcaseCardData;
  index: number;
  /** Grid area and height, given by the bento layout */
  className?: string;
  /** Red version of the Figma (one card per section) */
  isHighlighted?: boolean;
};

// Photo card with the number, the vehicle type and a glass panel with the details
export default function ShowcaseCard({ card, index, className = "", isHighlighted = false }: ShowcaseCardProps) {
  // Seed photos point to example domains that do not exist: if the photo fails, use the Figma one
  const [photo, setPhoto] = useState(card.photo || card.fallbackPhoto);
  const isMoto = card.type === "moto";
  const TypeIcon = isMoto ? Motorbike : Car;

  return (
    <Link
      href={card.href}
      className={`group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-box border p-3 transition ${
        isHighlighted ? "border-primary" : "border-white/8 hover:border-white/20"
      } ${className}`}
    >
      <Image
        src={photo}
        alt={card.title}
        fill
        sizes="(min-width: 1024px) 40vw, 100vw"
        onError={() => setPhoto(card.fallbackPhoto)}
        className="object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-black/70" />

      <span className="absolute top-3 left-4 font-display text-lg font-bold italic">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md bg-base-100/60 px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase backdrop-blur">
        <TypeIcon aria-hidden size={12} />
        {isMoto ? "Motorcycle" : "Car"}
      </span>

      {/* Glass panel: blurred, red when the card is highlighted */}
      <span
        className={`relative flex flex-col gap-1 rounded-[14px] border p-4 backdrop-blur-xl ${
          isHighlighted ? "border-white/15 bg-primary/45" : "border-white/10 bg-base-100/45"
        }`}
      >
        <span className="font-display text-xl leading-tight font-semibold uppercase lg:text-2xl">{card.title}</span>
        <span className="text-xs text-base-content/70">{card.subtitle}</span>
        {card.highlight && (
          <span
            className={`mt-2 text-[11px] font-semibold tracking-[0.08em] uppercase ${
              isHighlighted ? "text-base-content" : "text-primary"
            }`}
          >
            {card.highlight}
          </span>
        )}
        <span className="mt-2 flex items-center justify-between text-xs text-base-content/80">
          <span className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-base-100/70">
              <User aria-hidden size={12} />
            </span>
            @{card.username}
          </span>
          <span className="flex items-center gap-1.5" aria-label={`${card.likes} likes`}>
            <Heart aria-hidden size={16} />
            {card.likes}
          </span>
        </span>
      </span>
    </Link>
  );
}
