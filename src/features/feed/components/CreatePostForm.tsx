"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button, Card } from "@/components";
import { garageService, type GarageVehicle } from "@/features/garage";
import { checkImage } from "@/features/garage/vehicle-form";
import { postService } from "@/features/feed/services/post.service";
import {
  selectHasHydrated,
  selectUser,
  useSessionStore,
} from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";

type SelectedImage = {
  file: File;
  previewUrl: string;
};

type FormErrors = {
  description?: string;
  images?: string;
};

type PendingPost = {
  postId: string;
  mediaUrls: string[];
  nextMediaIndex: number;
};

export default function CreatePostForm() {
  const router = useRouter();
  const user = useSessionStore(selectUser);
  const hasHydrated = useSessionStore(selectHasHydrated);
  const userId = user?.id;
  const showToast = useToastStore((state) => state.show);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrls = useRef(new Set<string>());
  const pendingPost = useRef<PendingPost | null>(null);

  const [description, setDescription] = useState("");
  const [carId, setCarId] = useState("");
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [vehicleResult, setVehicleResult] = useState<{
    userId: string;
    vehicles?: GarageVehicle[];
    error?: string;
  } | null>(null);
  const [vehicleRetry, setVehicleRetry] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasPendingPost, setHasPendingPost] = useState(false);

  // La carga queda asociada al usuario para no reutilizar vehículos de otra sesión.
  useEffect(() => {
    if (!hasHydrated || !userId) return;
    let active = true;

    garageService
      .getUserVehicles(userId)
      .then((result) => {
        if (active) setVehicleResult({ userId, vehicles: result });
      })
      .catch((error: unknown) => {
        if (active) {
          setVehicleResult({
            userId,
            error:
              error instanceof Error
                ? error.message
                : "Could not load your vehicles",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, userId, vehicleRetry]);

  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    },
    [],
  );

  const isLoadingVehicles =
    !hasHydrated || Boolean(userId && vehicleResult?.userId !== userId);
  const currentVehicleResult =
    vehicleResult && vehicleResult.userId === userId ? vehicleResult : null;
  const vehiclesError = currentVehicleResult?.error ?? null;
  const vehicles = currentVehicleResult?.vehicles ?? [];

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";

    const validFiles: File[] = [];
    let imageError: string | undefined;
    selectedFiles.forEach((file) => {
      const error = checkImage(file);
      if (error) imageError = imageError ?? error;
      else validFiles.push(file);
    });

    const newImages = validFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { file, previewUrl };
    });

    if (newImages.length) setImages((current) => [...current, ...newImages]);
    setErrors((current) => ({
      ...current,
      images: imageError,
      description:
        newImages.length && current.description === "Write a caption or add at least one photo"
          ? undefined
          : current.description,
    }));
  }

  function removeImage(index: number) {
    const image = images[index];
    if (image) {
      URL.revokeObjectURL(image.previewUrl);
      previewUrls.current.delete(image.previewUrl);
    }
    setImages((current) => current.filter((_, currentIndex) => currentIndex !== index));
    setErrors((current) => ({ ...current, images: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pendingPost.current) {
      const nextErrors: FormErrors = {};
      if (!description.trim() && images.length === 0) {
        nextErrors.description = "Write a caption or add at least one photo";
      }
      if (errors.images) nextErrors.images = errors.images;
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length > 0) return;
    }

    setIsSubmitting(true);
    try {
      if (!pendingPost.current) {
        const mediaUrls = await Promise.all(
          images.map(({ file }) => garageService.uploadImage(file)),
        );
        const createdPost = await postService.createPost({
          ...(description.trim() ? { description: description.trim() } : {}),
          ...(carId ? { car_id: carId } : {}),
        });
        // Si falla asociar una foto, el siguiente intento continúa con el post existente.
        pendingPost.current = {
          postId: createdPost.id,
          mediaUrls,
          nextMediaIndex: 0,
        };
        setHasPendingPost(true);
      }

      const pending = pendingPost.current;
      if (!pending) throw new Error("Could not prepare your post. Please try again.");
      while (pending.nextMediaIndex < pending.mediaUrls.length) {
        await postService.addPhoto(
          pending.postId,
          pending.mediaUrls[pending.nextMediaIndex],
        );
        pending.nextMediaIndex += 1;
      }

      pendingPost.current = null;
      setHasPendingPost(false);
      showToast("Post published", "success");
      router.push("/feed");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not publish your post";
      showToast(
        pendingPost.current
          ? `Your post was created, but its photos could not all be attached. ${message}`
          : message,
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const fieldsDisabled = isSubmitting || hasPendingPost;

  return (
    <Card className="mx-auto w-full max-w-3xl">
      <form className="flex flex-col gap-6 p-6 sm:p-8" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-2">
          <label htmlFor="post-description" className="text-sm text-base-content/80">
            Caption
          </label>
          <textarea
            id="post-description"
            rows={5}
            value={description}
            disabled={fieldsDisabled}
            onChange={(event) => {
              setDescription(event.currentTarget.value);
              setErrors((current) => ({ ...current, description: undefined }));
            }}
            placeholder="Share the story behind your build..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "post-description-error" : undefined}
            className={`textarea w-full resize-y rounded-field bg-base-200 px-4 py-3 text-base shadow-none focus:outline-none ${
              errors.description
                ? "border-2 border-error"
                : "border-base-300 focus:border-primary"
            }`}
          />
          {errors.description && (
            <p id="post-description-error" className="text-xs text-error">
              {errors.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="post-vehicle" className="text-sm text-base-content/80">
            Vehicle <span className="text-base-content/60">(optional)</span>
          </label>
          <select
            id="post-vehicle"
            value={carId}
            disabled={fieldsDisabled || isLoadingVehicles || vehiclesError !== null}
            onChange={(event) => setCarId(event.currentTarget.value)}
            className="select h-13 w-full rounded-field border-base-300 bg-base-200 px-4 text-base focus:border-primary focus:outline-none"
          >
            <option value="">
              {isLoadingVehicles ? "Loading your vehicles..." : "No vehicle"}
            </option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {[vehicle.year, vehicle.name || `${vehicle.brand} ${vehicle.model}`]
                  .filter(Boolean)
                  .join(" ")}
              </option>
            ))}
          </select>
          {vehiclesError && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-error">
              <p role="alert">{vehiclesError}</p>
              <button
                type="button"
                className="font-semibold underline underline-offset-2"
                onClick={() => {
                  setVehicleResult(null);
                  setVehicleRetry((attempt) => attempt + 1);
                }}
              >
                Try again
              </button>
            </div>
          )}
          {!isLoadingVehicles && !vehiclesError && vehicles.length === 0 && (
            <p className="text-xs text-base-content/60">
              You can publish without linking a vehicle.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Photos</p>
              <p className="text-xs text-base-content/60">JPG, PNG or WebP · up to 10 MB each</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={fieldsDisabled}
              onChange={handleImageSelection}
              className="sr-only"
              aria-label="Add photos"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={fieldsDisabled}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              Add photos
            </Button>
          </div>
          {errors.images && (
            <p role="alert" className="text-xs text-error">
              {errors.images}
            </p>
          )}
          {images.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <li
                  key={image.previewUrl}
                  className="relative aspect-[4/3] overflow-hidden rounded-box border border-base-300"
                >
                  <Image
                    src={image.previewUrl}
                    alt={`Selected photo ${index + 1}`}
                    width={320}
                    height={240}
                    unoptimized
                    className="size-full object-cover"
                  />
                  <button
                    type="button"
                    disabled={fieldsDisabled}
                    onClick={() => removeImage(index)}
                    aria-label={`Remove photo ${index + 1}`}
                    className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-base-100/90 text-base-content hover:bg-base-100 disabled:opacity-50"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasPendingPost && (
          <p role="alert" className="text-sm text-warning">
            Your post was created. Retry publishing to finish attaching its photos.
          </p>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button
            type="button"
            variant="ghost"
            disabled={isSubmitting || hasPendingPost}
            onClick={() => router.push("/feed")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {hasPendingPost ? "Retry publishing" : "Publish post"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
