"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Card, InputText } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import { groupService } from "../services/group.service";

type GroupFormErrors = {
  name?: string;
  description?: string;
};

export default function CreateGroupForm() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.show);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [relatedBrand, setRelatedBrand] = useState("");
  const [errors, setErrors] = useState<GroupFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // La validación local deja cada error junto al campo antes de enviar.
    const nextErrors: GroupFormErrors = {};
    if (!name.trim()) nextErrors.name = "Group name is required";
    if (!description.trim()) nextErrors.description = "Description is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const group = await groupService.create({
        name: name.trim(),
        description: description.trim(),
        ...(relatedBrand.trim() ? { related_brand: relatedBrand.trim() } : {}),
      });
      showToast("Group created", "success");
      router.push(`/groups/${encodeURIComponent(group.id)}`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not create the group",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <header className="flex flex-col items-start gap-2">
        <Link
          href="/groups"
          className="-ml-3 flex h-9 items-center gap-2 rounded-field px-3 text-sm font-semibold transition-colors hover:bg-base-content/10"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to groups
        </Link>
        <span className="h-1 w-14 rounded-full bg-primary" />
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
          Create group
        </h1>
        <p className="text-lg leading-7 text-base-content/70">
          Start a community around what you love.
        </p>
      </header>

      <Card>
        <form className="flex flex-col gap-6 p-6 sm:p-8" onSubmit={handleSubmit}>
          <InputText
            label={<>Group name <span className="text-error">*</span></>}
            value={name}
            onChange={(event) => {
              setName(event.currentTarget.value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            placeholder="e.g. Classic Japanese Builds"
            error={errors.name}
            disabled={isSubmitting}
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="group-description" className="text-sm text-base-content/80">
              Description <span className="text-error">*</span>
            </label>
            <textarea
              id="group-description"
              rows={5}
              value={description}
              onChange={(event) => {
                setDescription(event.currentTarget.value);
                setErrors((current) => ({ ...current, description: undefined }));
              }}
              disabled={isSubmitting}
              placeholder="Tell people what this group is about..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "group-description-error" : undefined}
              className={`textarea w-full resize-y rounded-field bg-base-200 px-4 py-3 text-base shadow-none focus:outline-none ${
                errors.description
                  ? "border-2 border-error"
                  : "border-base-300 focus:border-primary"
              }`}
            />
            {errors.description && (
              <p id="group-description-error" className="text-xs text-error">
                {errors.description}
              </p>
            )}
          </div>

          <InputText
            label={<>Related brand <span className="text-base-content/60">(optional)</span></>}
            value={relatedBrand}
            onChange={(event) => setRelatedBrand(event.currentTarget.value)}
            placeholder="e.g. Honda"
            disabled={isSubmitting}
          />

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => router.push("/groups")}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              Create group
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
