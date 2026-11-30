"use client";

import { useState, type FormEvent } from "react";
import { useToastStore } from "@/shared/store/toast.store";
import { authService } from "../services/auth.service";
import { BackToLogin, CardHeading, EmailPillField, StatusNotice } from "./AuthCardParts";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ForgotPasswordFormProps = {
  /** Expired-link variant: same form, but with its own title and warning (Figma 05 · Expired link) */
  variant?: "default" | "expired";
};

export default function ForgotPasswordForm({ variant = "default" }: ForgotPasswordFormProps) {
  const showToast = useToastStore((state) => state.show);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // Email the link was sent to; when set, the card shows "Check your inbox"
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const cleanEmail = (sentTo ?? email).trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      await authService.forgotPassword(cleanEmail);
      // On resend the card is already in the sent state, so a toast confirms it
      if (sentTo) showToast("We sent you a new link.", "success");
      setSentTo(cleanEmail);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not send the link. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  }

  if (sentTo) {
    return (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <CardHeading title="Check your inbox">We sent a reset link to {sentTo}.</CardHeading>
        <EmailPillField value={sentTo} readOnly buttonLabel="Resend link" isLoading={isLoading} />
        <StatusNotice type="success" title="Link sent">
          Open the link from your inbox to choose a new password. Each link works only once. Didn&apos;t get it? Check
          spam or resend.
        </StatusNotice>
        <BackToLogin />
      </form>
    );
  }

  const isExpired = variant === "expired";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col">
      {isExpired ? (
        <CardHeading title="This link expired or was already used">
          Each reset link works only once. Request a new one below.
        </CardHeading>
      ) : (
        <CardHeading title="Forgot your password?">We&apos;ll email you a link to create a new one.</CardHeading>
      )}

      <EmailPillField
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError("");
        }}
        buttonLabel={isExpired ? "Send new link" : "Send link"}
        isLoading={isLoading}
        error={error}
      />

      {isExpired && (
        <StatusNotice type="warning" title="Link no longer valid">
          For your security, each link can be used a single time.
        </StatusNotice>
      )}

      <BackToLogin />
    </form>
  );
}
