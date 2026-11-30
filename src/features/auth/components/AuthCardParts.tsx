import Link from "next/link";
import type { ChangeEvent, ReactNode } from "react";
import { ArrowLeft, CircleCheck, Mail, TriangleAlert } from "lucide-react";
import { AlertIcon } from "@/components/icons";

// Pieces shared by the forgot / reset password cards

export function CardHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-1">
      <h1 className="font-display text-2xl leading-tight font-semibold uppercase">{title}</h1>
      <p className="text-sm text-base-content/70">{children}</p>
    </div>
  );
}

type EmailPillFieldProps = {
  value: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  buttonLabel: string;
  isLoading?: boolean;
  readOnly?: boolean;
  error?: string;
};

// Figma: one rounded pill with the mail icon, the email and the white button inside
export function EmailPillField({ value, onChange, buttonLabel, isLoading, readOnly, error }: EmailPillFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className={`flex h-14 items-center gap-3 rounded-full border bg-base-200/80 pr-1.5 pl-4 ${
          error ? "border-2 border-error" : "border-white/8 focus-within:border-primary"
        }`}
      >
        <Mail aria-hidden size={18} className="shrink-0 text-base-content/60" />
        <input
          type="email"
          name="email"
          autoComplete="email"
          aria-label="Email"
          aria-invalid={Boolean(error)}
          placeholder="Enter your email"
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          className={`min-w-0 grow bg-transparent text-sm outline-none placeholder:text-base-content/50 ${
            readOnly ? "text-base-content/70" : ""
          }`}
        />
        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-base-content px-4 text-sm font-semibold text-base-100 hover:bg-base-content/85 disabled:cursor-wait"
        >
          {isLoading && <span className="loading loading-spinner loading-xs" />}
          {buttonLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="flex items-center gap-1.5 pl-4 text-xs text-error">
          <AlertIcon size={14} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

type StatusNoticeProps = {
  type: "success" | "warning";
  title: string;
  children: ReactNode;
};

// Green (success) or amber (warning) panel with an icon, title and text
export function StatusNotice({ type, title, children }: StatusNoticeProps) {
  const isSuccess = type === "success";
  const Icon = isSuccess ? CircleCheck : TriangleAlert;

  return (
    <div
      role="status"
      className={`mt-4 flex gap-3 rounded-box border p-4 ${
        isSuccess
          ? "border-success/30 bg-linear-to-br from-success/18 to-success/4"
          : "border-warning/30 bg-linear-to-br from-warning/18 to-warning/4"
      }`}
    >
      <Icon aria-hidden size={16} className={`mt-0.5 shrink-0 ${isSuccess ? "text-success" : "text-warning"}`} />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{title}</p>
        <p className="text-xs leading-relaxed text-base-content/70">{children}</p>
      </div>
    </div>
  );
}

export function BackToLogin() {
  return (
    <Link
      href="/login"
      className="mt-6 inline-flex items-center gap-2 self-start pl-3 text-sm font-medium text-base-content hover:underline"
    >
      <ArrowLeft aria-hidden size={14} />
      Back to log in
    </Link>
  );
}
