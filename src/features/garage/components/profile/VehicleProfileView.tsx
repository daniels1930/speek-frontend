"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Check, Heart, Pencil, Plus, Share2 } from "lucide-react";
import Button from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import { useVehicleProfile } from "../../hooks/useVehicleProfile";
import type { VehicleMod, VehicleProfile } from "../../types";
import { colorToCss, vehicleName } from "../../utils";
import BuildBanner from "./BuildBanner";
import { H1 } from "./layout";
import LatestInstalled from "./LatestInstalled";
import OwnerCard from "./OwnerCard";
import SpecStrip from "./SpecStrip";
import VehicleGalleryStrip from "./VehicleGalleryStrip";
import VehicleHero from "./VehicleHero";
import VehiclePosts from "./VehiclePosts";
import VehicleTabs from "./VehicleTabs";

const ICON = { size: 16, strokeWidth: 1.5, "aria-hidden": true } as const;

// La foto principal y luego la galería, sin repetidas
function allPhotos(vehicle: VehicleProfile) {
  const urls = [
    vehicle.photo,
    ...vehicle.photos.map((photo) => photo.photo_url),
  ];
  return [...new Set(urls.filter((url): url is string => !!url))];
}

// Las 3 mejoras instaladas más recientes (por fecha de instalación o de registro)
function latestInstalled(mods: VehicleMod[]) {
  const date = (mod: VehicleMod) =>
    new Date(mod.install_date ?? mod.created_at).getTime();
  return mods
    .filter((mod) => mod.status === "installed")
    .sort((a, b) => date(b) - date(a))
    .slice(0, 3);
}

// Lo que reciben las pestañas Build y Questions (las arman sus features)
export interface BuildTabContext {
  vehicle: VehicleProfile;
  isOwner: boolean;
  updatePaint: (color: string) => Promise<void>;
  refresh: () => void;
}

interface VehicleProfileViewProps {
  vehicleId: string;
  /** "build" = /vehicles/:id/build, "questions" = /vehicles/:id/questions; por defecto el resumen (Overview / Posts) */
  section?: "overview" | "build" | "questions";
  /** Contenido de la pestaña Build o Questions */
  renderSection?: (context: BuildTabContext) => ReactNode;
}

// Figma: 09 · Vehicle profile (Visitor / Owner / No photo) y 11 · Build, que comparten el encabezado
export default function VehicleProfileView({
  vehicleId,
  section = "overview",
  renderSection,
}: VehicleProfileViewProps) {
  const router = useRouter();
  // ?tab=posts muestra las publicaciones en lugar del resumen
  const searchParams = useSearchParams();
  const showPosts =
    section === "overview" && searchParams.get("tab") === "posts";
  const showBuild = section === "build";
  const showQuestions = section === "questions";
  const profile = useVehicleProfile(vehicleId);
  const { vehicle, isOwner, busy } = profile;
  // Foto elegida en la galería; por defecto la principal
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  // Fotos que no cargaron: se quitan y, si no queda ninguna, se ve el hero sin foto
  const [brokenPhotos, setBrokenPhotos] = useState<string[]>([]);
  const markBroken = (photo: string) =>
    setBrokenPhotos((current) => [...current, photo]);

  if (profile.isLoading && !vehicle)
    return <LoadingState label="Loading vehicle…" />;

  if (profile.notFound) {
    return (
      <EmptyState
        title="Vehicle not found"
        description="It may have been deleted or the link is wrong."
        action={
          <Link href="/garage" className="link">
            Back to my garage
          </Link>
        }
      />
    );
  }

  if (profile.error || !vehicle) {
    return (
      <ErrorState
        message={profile.error ?? "Could not load the vehicle"}
        onRetry={profile.retry}
      />
    );
  }

  const photos = allPhotos(vehicle).filter(
    (photo) => !brokenPhotos.includes(photo),
  );
  const heroPhoto =
    selectedPhoto && photos.includes(selectedPhoto)
      ? selectedPhoto
      : (photos[0] ?? null);

  const installed = vehicle.modifications.filter(
    (mod) => mod.status === "installed",
  );
  const planned = vehicle.modifications.filter(
    (mod) => mod.status === "planned",
  );
  const invested = installed.reduce(
    (total, mod) => total + (Number(mod.price) || 0),
    0,
  );
  const latest = latestInstalled(vehicle.modifications);

  const shareButton = (
    <Button
      variant="outline"
      className="w-13 px-0"
      onClick={profile.share}
      aria-label="Share vehicle"
    >
      <Share2 size={20} strokeWidth={1.75} aria-hidden />
    </Button>
  );

  const actions = isOwner ? (
    <>
      <Button onClick={() => router.push(`/vehicles/${vehicle.id}/edit`)}>
        <Pencil {...ICON} />
        Edit vehicle
      </Button>
      {shareButton}
    </>
  ) : (
    <>
      <Button
        onClick={profile.toggleFollowVehicle}
        isLoading={busy === "following"}
        aria-pressed={profile.isFollowing}
      >
        {busy !== "following" &&
          (profile.isFollowing ? <Check {...ICON} /> : <Plus {...ICON} />)}
        {profile.isFollowing ? "Following" : "Follow vehicle"}
      </Button>
      <Button
        variant="outline"
        onClick={profile.toggleDreamGarage}
        isLoading={busy === "dream_garage"}
        aria-pressed={profile.inDreamGarage}
      >
        {busy !== "dream_garage" && (
          <Heart
            {...ICON}
            className={profile.inDreamGarage ? "fill-primary text-primary" : ""}
          />
        )}
        {profile.inDreamGarage ? "In your Dream Garage" : "Add to Dream Garage"}
      </Button>
      {shareButton}
    </>
  );

  // Título y descripción de la pestaña con los datos del vehículo (React los sube al <head>)
  const pageTitle = `${vehicleName(vehicle)}${showBuild ? " build" : showQuestions ? " questions" : ""} | Speek`;
  const pageDescription =
    vehicle.description ??
    `${vehicle.brand} ${vehicle.model} by @${vehicle.user.username} on Speek`;

  return (
    // -my-10: el hero va pegado a la barra y la última banda pegada al footer
    <div className="-my-10 flex flex-col">
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <VehicleHero
        vehicle={vehicle}
        photo={heroPhoto}
        onPhotoError={markBroken}
        isOwner={isOwner}
        actions={actions}
        ownerCard={
          <OwnerCard
            owner={vehicle.user}
            isOwner={isOwner}
            isFollowing={profile.followsOwner}
            isBusy={busy === "owner"}
            onToggleFollow={profile.toggleFollowOwner}
          />
        }
      />

      <VehicleGalleryStrip
        photos={photos}
        selected={heroPhoto}
        onSelect={setSelectedPhoto}
        onPhotoError={markBroken}
      />

      <SpecStrip vehicle={vehicle} />

      <section className="flex flex-col gap-12 pt-12 pb-20">
        <VehicleTabs
          vehicleId={vehicle.id}
          active={
            showBuild
              ? "build"
              : showQuestions
                ? "questions"
                : showPosts
                  ? "posts"
                  : "overview"
          }
          buildCount={vehicle.modifications.length}
        />
        {showBuild || showQuestions ? (
          renderSection?.({
            vehicle,
            isOwner,
            updatePaint: profile.updatePaint,
            refresh: profile.refresh,
          })
        ) : showPosts ? (
          <VehiclePosts vehicle={vehicle} />
        ) : (
          <div className="flex flex-col gap-4">
            <h2 className={H1}>About this build</h2>
            <p className="text-lg leading-7 whitespace-pre-line text-base-content/70 lg:columns-2 lg:gap-12">
              {vehicle.description ||
                (isOwner
                  ? "Tell the community about your vehicle. Add a description from Edit vehicle."
                  : "No description yet.")}
            </p>
          </div>
        )}
      </section>

      {/* El resumen del build y lo último instalado van en Overview */}
      {!showPosts && !showBuild && !showQuestions && (
        <>
          <BuildBanner
            vehicleId={vehicle.id}
            vehicleType={vehicle.type}
            paint={colorToCss(vehicle.color)}
            color={vehicle.color}
            title={`${vehicleName(vehicle)} build`}
            installed={installed.length}
            planned={planned.length}
            invested={invested}
          />

          {latest.length > 0 && (
            <LatestInstalled vehicleId={vehicle.id} mods={latest} />
          )}
          {/* Sin mejoras instaladas, el banner queda pegado al footer como en el Figma */}
          {latest.length === 0 && <div className="h-10" />}
        </>
      )}
    </div>
  );
}
