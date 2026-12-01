"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Car, Motorbike, Plus, Users } from "lucide-react";
import type { ProfileBuild, ProfileGroup, ProfilePost, ProfileVehicle } from "../types";

// Pieces of the profile tabs. Photos from the backend can fail (seed URLs), so each one has a fallback

function SafePhoto({ src, alt, className = "" }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={`relative overflow-hidden bg-linear-to-br from-base-300 via-base-200 to-primary/40 ${className}`}>
      {!failed && src && (
        <Image src={src} alt={alt} fill unoptimized className="object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

export function SectionTitle({ title, count, href }: { title: string; count: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-semibold uppercase lg:text-[28px]">
        {title} <span className="text-base-content/40">{count}</span>
      </h2>
      {href && (
        <Link href={href} className="flex items-center gap-1.5 text-sm font-medium hover:underline">
          View all <ArrowRight aria-hidden size={14} />
        </Link>
      )}
    </div>
  );
}

export function vehicleTitle(vehicle: ProfileVehicle) {
  return [`${vehicle.brand} ${vehicle.model}`, vehicle.year].filter(Boolean).join(" · ");
}

export function VehicleTile({ vehicle, index, big = false }: { vehicle: ProfileVehicle; index: number; big?: boolean }) {
  const isMoto = vehicle.type === "moto";
  const Icon = isMoto ? Motorbike : Car;
  return (
    <Link
      href={`/vehicles/${vehicle.id}`}
      className={`group relative flex flex-col justify-end overflow-hidden rounded-box border border-white/8 p-3 hover:border-white/20 ${
        big ? "min-h-[300px] sm:col-span-full lg:min-h-[340px]" : "min-h-[220px]"
      }`}
    >
      <SafePhoto src={vehicle.photo} alt={vehicleTitle(vehicle)} className="absolute! inset-0" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/20 via-transparent to-black/70" />
      <span className="absolute top-3 left-4 font-display text-lg font-bold italic">{String(index + 1).padStart(2, "0")}</span>
      <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md bg-base-100/60 px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase backdrop-blur">
        <Icon aria-hidden size={12} />
        {isMoto ? "Motorcycle" : "Car"}
      </span>
      <span className="relative flex flex-col gap-1 rounded-[14px] border border-white/10 bg-base-100/45 p-4 backdrop-blur-xl">
        <span className={`font-display leading-tight font-semibold uppercase ${big ? "text-2xl" : "text-lg"}`}>{vehicleTitle(vehicle)}</span>
        <span className="text-xs text-base-content/70">{[vehicle.name, vehicle.potence].filter(Boolean).join(" · ")}</span>
      </span>
    </Link>
  );
}

export function AddVehicleTile() {
  return (
    <Link
      href="/garage/new"
      className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-box border border-dashed border-white/20 text-[11px] font-semibold tracking-[0.12em] uppercase hover:border-white/40"
    >
      <span className="flex size-9 items-center justify-center rounded-full border border-white/25">
        <Plus aria-hidden size={16} />
      </span>
      Add vehicle
    </Link>
  );
}

function modName(mod: ProfileBuild["modifications"][number]) {
  return mod.name ?? mod.modification_catalog?.name ?? "Mod";
}

export function BuildRow({ build, vehicle }: { build: ProfileBuild; vehicle?: ProfileVehicle }) {
  const installed = build.modifications.filter((mod) => mod.status === "installed").length;
  const total = build.modifications.length;
  const progress = total ? Math.round((installed / total) * 100) : 0;
  const isMoto = vehicle?.type === "moto";
  const Icon = isMoto ? Motorbike : Car;

  return (
    <Link
      href={`/vehicles/${build.car_id}/build`}
      className="flex flex-col gap-4 rounded-box border border-white/8 bg-base-200 p-3 hover:border-white/20 sm:flex-row sm:items-center"
    >
      <SafePhoto src={vehicle?.photo ?? null} alt="" className="h-24 w-full shrink-0 rounded-[12px] sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex w-fit items-center gap-1.5 rounded-md bg-base-300 px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase">
          <Icon aria-hidden size={12} />
          {isMoto ? "Motorcycle" : "Car"}
        </span>
        <span className="text-lg font-semibold">
          {[build.name, vehicle?.model].filter(Boolean).join(" · ") || "Build"}
        </span>
        <span className="text-xs text-base-content/60">
          {installed} of {total} mods installed
        </span>
        <span className="h-1 w-full max-w-sm overflow-hidden rounded-full bg-base-300">
          <span className="block h-full bg-primary" style={{ width: `${progress}%` }} />
        </span>
      </div>
      <ul className="flex flex-wrap gap-1.5 sm:max-w-[45%] sm:justify-end">
        {build.modifications.slice(0, 3).map((mod) => (
          <li key={mod.id} className="rounded-full border border-white/15 px-2.5 py-1 text-[11px]">
            {modName(mod)}
          </li>
        ))}
      </ul>
    </Link>
  );
}

function timeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(minutes, 1)} m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

export function PostTile({ post, authorId, authorName }: { post: ProfilePost; authorId: string; authorName: string }) {
  const photo = post.media.find((media) => media.media_type === "photo");
  const meta = [timeAgo(post.created_at), post.group?.name ?? (post.car ? `${post.car.brand} ${post.car.model}` : null)]
    .filter(Boolean)
    .join(" · ");
  return (
    <article className="relative flex flex-col overflow-hidden rounded-box border border-white/8 bg-base-200 hover:border-white/20">
      <Link
        href={`/posts/${post.id}`}
        aria-label="View post"
        className="absolute inset-0 z-0"
      />
      <span className="pointer-events-none relative z-10 flex flex-col gap-1 p-4">
        <Link
          href={`/users/${encodeURIComponent(authorId)}`}
          className="pointer-events-auto relative z-10 w-fit text-sm font-semibold hover:underline"
        >
          {authorName}
        </Link>
        <span className="text-xs text-base-content/60">{meta}</span>
      </span>
      {post.description && <p className="pointer-events-none relative z-10 line-clamp-3 px-4 pb-4 text-sm text-base-content/85">{post.description}</p>}
      {photo && <SafePhoto src={photo.media_url} alt="" className="pointer-events-none relative z-10 mt-auto aspect-[4/3] w-full" />}
    </article>
  );
}

export function GroupRow({ group }: { group: ProfileGroup }) {
  return (
    <li className="flex items-center gap-3">
      {group.photo ? (
        <SafePhoto src={group.photo} alt="" className="size-11 shrink-0 rounded-[10px]" />
      ) : (
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-base-300">
          <Users aria-hidden size={18} />
        </span>
      )}
      <span className="min-w-0 flex-1 truncate font-semibold">{group.name}</span>
      <Link href={`/groups/${group.id}`} className="rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase hover:bg-white/5">
        View
      </Link>
    </li>
  );
}
