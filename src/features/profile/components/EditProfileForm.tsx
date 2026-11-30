"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Camera } from "lucide-react";
import { Avatar, Button, ErrorState, InputText, LoadingState } from "@/components";
import { selectUpdateUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { profileService } from "../services/profile.service";
import type { Profile } from "../types";

type Values = { name: string; username: string; bio: string };
type Errors = Partial<Record<keyof Values | "picture", string>>;

// Same rules as the backend (UpdateProfileDto)
const NAME_MAX = 80;
const BIO_MAX = 300;
const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  else if (values.name.trim().length > NAME_MAX) errors.name = `Use ${NAME_MAX} characters or fewer.`;

  if (values.username.length < 3 || values.username.length > 30) errors.username = "Use 3 to 30 characters.";
  else if (!USERNAME_PATTERN.test(values.username)) errors.username = "Use only letters, numbers, periods and underscores.";

  if (values.bio.length > BIO_MAX) errors.bio = `Use ${BIO_MAX} characters or fewer.`;
  return errors;
}

// Figma 25 · Edit profile: form on the left, live preview on the right
export default function EditProfileForm() {
  const router = useRouter();
  const updateSessionUser = useSessionStore(selectUpdateUser);
  const showToast = useToastStore((state) => state.show);
  const fileInput = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState("");
  const [values, setValues] = useState<Values>({ name: "", username: "", bio: "" });
  const [picture, setPicture] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const me = await profileService.getMe();
      setProfile(me);
      setValues({ name: me.name, username: me.username, bio: me.bio ?? "" });
      setPicture(me.picture);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load your profile.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function update(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handlePicture(file: File | undefined) {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setErrors((current) => ({ ...current, picture: "Use a JPG, PNG or WebP image." }));
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      setErrors((current) => ({ ...current, picture: "The image must be 10 MB or smaller." }));
      return;
    }
    setErrors((current) => ({ ...current, picture: undefined }));
    setIsUploading(true);
    try {
      setPicture(await profileService.uploadPicture(file));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not upload the photo.", "error");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || isSaving) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setFormError(Object.keys(nextErrors).length > 0);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const saved = await profileService.updateMe({
        name: values.name.trim(),
        username: values.username.trim(),
        bio: values.bio.trim(),
        ...(picture && picture !== profile.picture ? { picture } : {}),
      });
      // The navbar menu reads the session, so it shows the new name and photo right away
      updateSessionUser({ name: saved.name, username: saved.username, picture: saved.picture });
      showToast("Profile updated", "success");
      router.push("/profile");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save your changes.";
      // The backend answers 409 when the username is taken: show it under that field, as in the Figma
      if (/username/i.test(message)) {
        setErrors({ username: `@${values.username} is already taken. Try another one.` });
        setFormError(true);
      } else {
        showToast(message, "error");
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (loadError) return <ErrorState message={loadError} onRetry={load} />;
  if (!profile) return <LoadingState label="Loading your profile…" />;

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-4xl font-bold uppercase italic lg:text-5xl">Edit profile</h1>
          <p className="text-sm text-base-content/70">Changes show up on your public profile as soon as you save.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/profile" className="btn btn-ghost rounded-field">
            Cancel
          </Link>
          <Button type="submit" isLoading={isSaving} disabled={hasErrors || isUploading}>
            Save changes
          </Button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-4">
          {formError && (
            <div role="alert" className="flex gap-3 rounded-box border border-error/40 bg-error/10 p-4">
              <AlertCircle aria-hidden size={18} className="mt-0.5 shrink-0 text-error" />
              <div>
                <p className="font-semibold">We couldn&apos;t save your changes</p>
                <p className="text-sm text-base-content/70">Fix the highlighted field and try again.</p>
              </div>
            </div>
          )}

          <section className="flex flex-col gap-6 rounded-box border border-white/8 bg-base-200 p-6">
            <div>
              <h2 className="text-xl font-semibold">Public info</h2>
              <p className="text-sm text-base-content/70">Your photo, name, username and bio. This is what people see on your profile.</p>
            </div>

            <div className="flex items-center gap-4">
              <Avatar name={values.name || profile.name} src={picture} size="lg" />
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={isUploading}
                  className="flex w-fit cursor-pointer items-center gap-2 rounded-field bg-base-300 px-3 py-2 text-sm font-semibold hover:bg-base-300/70"
                >
                  {isUploading ? <span className="loading loading-spinner loading-xs" /> : <Camera aria-hidden size={16} />}
                  {isUploading ? "Uploading…" : "Change photo"}
                </button>
                <p className={`text-xs ${errors.picture ? "text-error" : "text-base-content/60"}`}>
                  {errors.picture ?? "JPG, PNG or WebP · up to 10 MB"}
                </p>
              </div>
              <input
                ref={fileInput}
                type="file"
                accept={IMAGE_TYPES.join(",")}
                className="hidden"
                onChange={(event) => void handlePicture(event.target.files?.[0])}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InputText
                label="Full name"
                name="name"
                autoComplete="name"
                maxLength={NAME_MAX}
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                error={errors.name}
              />
              <InputText
                label="Username"
                name="username"
                autoComplete="username"
                maxLength={30}
                value={values.username}
                onChange={(event) => update("username", event.target.value)}
                hint={`speek.app/@${values.username || "username"}`}
                error={errors.username}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="bio" className="text-sm text-base-content/80">
                Bio
              </label>
              <div className={`relative rounded-field border bg-base-200 ${errors.bio ? "border-2 border-error" : "border-base-300 focus-within:border-primary"}`}>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  value={values.bio}
                  onChange={(event) => update("bio", event.target.value)}
                  aria-invalid={Boolean(errors.bio)}
                  className="w-full resize-none bg-transparent px-4 py-3 pr-20 text-base outline-none"
                />
                <span className={`absolute right-4 bottom-3 text-xs ${values.bio.length > BIO_MAX ? "text-error" : "text-base-content/60"}`}>
                  {values.bio.length} / {BIO_MAX}
                </span>
              </div>
              {errors.bio && <p className="text-xs text-error">{errors.bio}</p>}
            </div>
          </section>
        </div>

        {/* Live preview */}
        <aside className="flex flex-col gap-3">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-base-content/70 uppercase">Preview</p>
          <div className="glow flex flex-col items-center gap-3 rounded-box border border-white/8 bg-base-200 p-6 text-center">
            <Avatar name={values.name || profile.name} src={picture} size="lg" />
            <p className="text-lg font-semibold">{values.name || "Your name"}</p>
            <p className="text-xs text-base-content/60">@{values.username || "username"}</p>
            {values.bio && <p className="text-sm text-base-content/80">{values.bio}</p>}
            <dl className="mt-2 flex gap-6">
              {[
                { label: "Vehicles", value: profile.vehicles.length },
                { label: "Followers", value: profile.followers_count },
                { label: "Following", value: profile.following_count },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-xs text-base-content/60">{stat.label}</dt>
                  <dd className="text-lg font-semibold">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="text-sm text-base-content/70">Updates as you type. Followers see the new version after you save.</p>
        </aside>
      </div>
    </form>
  );
}
