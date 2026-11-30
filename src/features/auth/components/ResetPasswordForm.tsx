"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, InputPassword } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import { authService } from "../services/auth.service";
import { CardHeading, StatusNotice } from "./AuthCardParts";
import ForgotPasswordForm from "./ForgotPasswordForm";

type ResetPasswordFormProps = {
  /** Token from the email link (?token=...). Without it the link is treated as expired */
  token: string | null;
};

type FieldErrors = { password?: string; confirm?: string };

// Same rule as the Figma hint: 8+ characters with upper case, lower case and a number (backend max is 72)
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const showToast = useToastStore((state) => state.show);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<"form" | "success" | "expired">(token ? "form" : "expired");

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    if (!STRONG_PASSWORD.test(password)) {
      nextErrors.password = "Use 8 to 72 characters with upper case, lower case and a number.";
    }
    if (!confirm) {
      nextErrors.confirm = "Confirm your new password.";
    } else if (confirm !== password) {
      nextErrors.confirm = "Passwords don't match.";
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !token) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (nextErrors.password || nextErrors.confirm) return;

    setIsLoading(true);
    try {
      await authService.resetPassword(token, password);
      setStatus("success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      // The backend answers 400 with this text when the token expired or was already used
      if (/invalid or has expired/i.test(message)) {
        setStatus("expired");
      } else {
        showToast(message || "Could not update your password. Please try again.", "error");
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (status === "expired") {
    return <ForgotPasswordForm variant="expired" />;
  }

  if (status === "success") {
    return (
      <div className="flex flex-col">
        <CardHeading title="Password updated">You&apos;re all set. Log in with your new password.</CardHeading>
        <StatusNotice type="success" title="Your garage is safe">
          Your vehicles, posts and followers are all still here.
        </StatusNotice>
        <Link
          href="/login"
          className="btn mt-4 h-13 w-full rounded-full border-none bg-base-content text-[15px] font-semibold text-base-100 shadow-none hover:bg-base-content/85"
        >
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <CardHeading title="Create a new password">Use one you haven&apos;t used on Speek before.</CardHeading>

      <InputPassword
        label="New password"
        name="new-password"
        autoComplete="new-password"
        maxLength={72}
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setErrors((current) => ({ ...current, password: undefined }));
        }}
        hint="8+ characters with upper case, lower case and a number"
        error={errors.password}
      />

      <InputPassword
        label="Confirm new password"
        name="confirm-password"
        autoComplete="new-password"
        maxLength={72}
        value={confirm}
        onChange={(event) => {
          setConfirm(event.target.value);
          setErrors((current) => ({ ...current, confirm: undefined }));
        }}
        error={errors.confirm}
      />

      <Button type="submit" fullWidth isLoading={isLoading} className="mt-2 rounded-full">
        Update password
      </Button>

      <p className="text-center text-sm text-base-content/70">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-base-content hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
