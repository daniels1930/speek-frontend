"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { ChevronDown, X } from "lucide-react";
import { Avatar, Button, InputText } from "@/components";
import { AlertIcon } from "@/components/icons";
import type { VehicleProfile } from "@/features/garage";
import type { AskPayload, QaUser } from "../types";

const TITLE_MAX = 150;
const TEXT_MAX = 500;

interface AskQuestionModalProps {
  isOpen: boolean;
  vehicle: VehicleProfile;
  me: QaUser;
  onClose: () => void;
  onSubmit: (payload: AskPayload) => Promise<void>;
}

type Errors = Partial<Record<"title" | "text" | "form", string>>;

function validate(title: string, text: string): Errors {
  const errors: Errors = {};
  if (!title.trim()) errors.title = "Add a title for your question";
  else if (title.trim().length > TITLE_MAX)
    errors.title = `The title cannot exceed ${TITLE_MAX} characters`;
  if (!text.trim()) errors.text = "Write your question";
  else if (text.trim().length > TEXT_MAX)
    errors.text = `The question cannot exceed ${TEXT_MAX} characters`;
  return errors;
}

// Figma: 10 · Questions / Ask modal
export default function AskQuestionModal({
  isOpen,
  vehicle,
  me,
  onClose,
  onSubmit,
}: AskQuestionModalProps) {
  const titleId = useId();
  const textId = useId();
  const modId = useId();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [modificationId, setModificationId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [isSending, setIsSending] = useState(false);

  // Escape cierra (si no está enviando)
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSending) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSending, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = validate(title, text);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setIsSending(true);
    try {
      await onSubmit({
        title: title.trim(),
        text: text.trim(),
        modificationId: modificationId || null,
      });
      setTitle("");
      setText("");
      setModificationId("");
      onClose();
    } catch (err) {
      setErrors({
        form:
          err instanceof Error ? err.message : "Could not post the question",
      });
    } finally {
      setIsSending(false);
    }
  }

  const vehicleLabel = [
    `${vehicle.brand} ${vehicle.model}`.toUpperCase(),
    vehicle.year,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSending) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${titleId}-heading`}
        onSubmit={handleSubmit}
        noValidate
        className="glow flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-box border border-white/16 bg-base-200 shadow-[0_8px_16px_-4px_rgb(0_0_0/0.6),0_32px_64px_-8px_rgb(0_0_0/0.6)] sm:max-w-140 sm:rounded-box"
      >
        <header className="flex items-center justify-between gap-4 px-6 pt-6">
          <h2
            id={`${titleId}-heading`}
            className="font-display text-2xl leading-[30px] font-semibold"
          >
            Ask about this vehicle
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            aria-label="Close"
            className="flex size-9 items-center justify-center rounded-selector hover:bg-base-content/10"
          >
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        <div className="flex flex-col gap-5 overflow-y-auto px-6 pt-5 pb-6">
          <div className="flex items-center gap-3">
            <Avatar name={me.name} src={me.picture} size="md" />
            <p className="flex min-w-0 flex-col">
              <span className="truncate text-sm leading-5 font-semibold">
                {me.name}
              </span>
              <span className="truncate text-xs leading-4 font-medium text-base-content/70">
                Asking the owner of {vehicleLabel}
              </span>
            </p>
          </div>

          <InputText
            id={titleId}
            label={
              <>
                Title <span className="text-error">*</span>
              </>
            }
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title)
                setErrors((current) => ({ ...current, title: undefined }));
            }}
            placeholder="e.g. Which exhaust did you use?"
            maxLength={TITLE_MAX + 1}
            error={errors.title}
            autoFocus
          />

          <div className="flex flex-col gap-2">
            <label htmlFor={textId} className="text-sm text-base-content/80">
              Your question <span className="text-error">*</span>
            </label>
            <div
              className={`relative rounded-field bg-base-200 ${
                errors.text
                  ? "border-2 border-error"
                  : "border border-base-300 focus-within:border-primary"
              }`}
            >
              <textarea
                id={textId}
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  if (errors.text)
                    setErrors((current) => ({ ...current, text: undefined }));
                }}
                rows={4}
                maxLength={TEXT_MAX + 1}
                placeholder="Give the owner some context so they can answer better..."
                aria-invalid={Boolean(errors.text)}
                aria-describedby={errors.text ? `${textId}-error` : undefined}
                className="block min-h-28 w-full resize-y bg-transparent px-4 pt-3.5 pb-7 text-base leading-6 outline-none placeholder:text-base-content/50"
              />
              <span
                className={`pointer-events-none absolute right-4 bottom-2 text-xs ${
                  text.length > TEXT_MAX ? "text-error" : "text-base-content/70"
                }`}
              >
                {text.length} / {TEXT_MAX}
              </span>
            </div>
            {errors.text && (
              <p
                id={`${textId}-error`}
                className="flex items-center gap-1.5 text-xs text-error"
              >
                <AlertIcon size={14} className="shrink-0" />
                {errors.text}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={modId} className="text-sm text-base-content/80">
              Related modification
            </label>
            <div className="relative flex h-13 items-center rounded-field border border-base-300 bg-base-200 focus-within:border-primary">
              <select
                id={modId}
                value={modificationId}
                onChange={(event) => setModificationId(event.target.value)}
                disabled={vehicle.modifications.length === 0}
                className="h-full w-full cursor-pointer appearance-none bg-transparent pr-10 pl-4 text-base outline-none disabled:cursor-not-allowed disabled:text-base-content/40"
              >
                <option value="" className="bg-base-200">
                  {vehicle.modifications.length === 0
                    ? "This build has no modifications yet"
                    : "Select a modification"}
                </option>
                {vehicle.modifications.map((mod) => (
                  <option key={mod.id} value={mod.id} className="bg-base-200">
                    {[
                      mod.modification_catalog?.category,
                      mod.name ?? mod.modification_catalog?.name,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={20}
                strokeWidth={1.75}
                aria-hidden
                className="pointer-events-none absolute right-4"
              />
            </div>
            <p className="text-xs text-base-content/70">Optional</p>
          </div>

          {errors.form && (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-sm text-error"
            >
              <AlertIcon size={16} className="shrink-0" />
              {errors.form}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-base-300 px-6 py-5">
          <Button variant="ghost" onClick={onClose} disabled={isSending}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSending}>
            Post question
          </Button>
        </footer>
      </form>
    </div>
  );
}
