"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/button";
import { Card } from "@/components/Card";
import InputPassword from "@/components/input-password";
import InputText from "@/components/input-text";
import { useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import {
  isWrongPasswordError,
  settingsService,
} from "../services/settings.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AccountSectionProps {
  currentEmail: string;
  onEmailUpdated: (newEmail: string) => void;
}

export default function AccountSection({
  currentEmail,
  onEmailUpdated,
}: AccountSectionProps) {
  // Email sub-form state
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [newEmailError, setNewEmailError] = useState<string | undefined>();
  const [emailPasswordError, setEmailPasswordError] = useState<
    string | undefined
  >();
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  // Password sub-form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPasswordError, setCurrentPasswordError] = useState<
    string | undefined
  >();
  const [newPasswordError, setNewPasswordError] = useState<
    string | undefined
  >();
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | undefined
  >();
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  async function handleUpdateEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUpdatingEmail) return;

    setNewEmailError(undefined);
    setEmailPasswordError(undefined);

    const trimmedEmail = newEmail.trim().toLowerCase();
    let hasError = false;

    if (!trimmedEmail) {
      setNewEmailError("Enter a valid email address");
      hasError = true;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setNewEmailError("Enter a valid email address");
      hasError = true;
    } else if (trimmedEmail === currentEmail.trim().toLowerCase()) {
      setNewEmailError("New email must be different from your current email");
      hasError = true;
    }

    if (!emailPassword) {
      setEmailPasswordError("Enter your current password");
      hasError = true;
    }

    if (hasError) return;

    setIsUpdatingEmail(true);
    try {
      const updated = await settingsService.changeEmail({
        email: trimmedEmail,
        password: emailPassword,
      });
      const nextEmail = updated?.email ?? trimmedEmail;

      onEmailUpdated(nextEmail);
      // Update only the email field in the global session store (never full /users/me payload)
      useSessionStore.getState().updateUser({ email: nextEmail });

      setNewEmail("");
      setEmailPassword("");
      useToastStore
        .getState()
        .show("Email updated successfully.", "success");
    } catch (err) {
      if (isWrongPasswordError(err)) {
        setEmailPasswordError("Wrong current password");
      } else if (
        err instanceof Error &&
        /already exists/i.test(err.message)
      ) {
        setNewEmailError(err.message);
      } else {
        const message =
          err instanceof Error
            ? err.message
            : "Could not update your email. Please try again.";
        useToastStore.getState().show(message, "error");
      }
    } finally {
      setIsUpdatingEmail(false);
    }
  }

  async function handleUpdatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUpdatingPassword) return;

    setCurrentPasswordError(undefined);
    setNewPasswordError(undefined);
    setConfirmPasswordError(undefined);

    let hasError = false;

    if (!currentPassword) {
      setCurrentPasswordError("Enter your current password");
      hasError = true;
    }

    if (!newPassword) {
      setNewPasswordError("New password must be at least 8 characters long");
      hasError = true;
    } else if (newPassword.length < 8) {
      setNewPasswordError("New password must be at least 8 characters long");
      hasError = true;
    } else if (newPassword.length > 72) {
      setNewPasswordError("New password cannot exceed 72 characters");
      hasError = true;
    } else if (currentPassword && newPassword === currentPassword) {
      setNewPasswordError(
        "The new password must be different from the current password",
      );
      hasError = true;
    }

    if (!confirmPassword || confirmPassword !== newPassword) {
      setConfirmPasswordError("Passwords don't match");
      hasError = true;
    }

    if (hasError) return;

    setIsUpdatingPassword(true);
    try {
      const response = await settingsService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      useToastStore
        .getState()
        .show(
          response?.message || "Password updated successfully.",
          "success",
        );
    } catch (err) {
      if (isWrongPasswordError(err)) {
        setCurrentPasswordError("Wrong current password");
      } else if (
        err instanceof Error &&
        /do not match/i.test(err.message)
      ) {
        setConfirmPasswordError("Passwords don't match");
      } else {
        const message =
          err instanceof Error
            ? err.message
            : "Could not update your password. Please try again.";
        useToastStore.getState().show(message, "error");
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  }

  return (
    <section id="account" className="scroll-mt-24">
      <Card className="border border-white/10 bg-base-200/90 p-5 sm:p-6">
        <div className="flex flex-col gap-6">
          {/* Email section */}
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-base-content uppercase">
                Account
              </h2>
              <p className="mt-1 text-sm text-base-content/70">
                Signed in as{" "}
                <span className="font-semibold text-base-content">
                  {currentEmail}
                </span>
                . To change your email, confirm it with your password.
              </p>
            </div>

            <form
              onSubmit={handleUpdateEmail}
              noValidate
              className="flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InputText
                  label="New email"
                  type="email"
                  name="newEmail"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={newEmail}
                  onChange={(e) => {
                    setNewEmail(e.target.value);
                    if (newEmailError) setNewEmailError(undefined);
                  }}
                  error={newEmailError}
                  disabled={isUpdatingEmail}
                />

                <InputPassword
                  label="Current password"
                  name="emailCurrentPassword"
                  placeholder="Enter current password"
                  value={emailPassword}
                  onChange={(e) => {
                    setEmailPassword(e.target.value);
                    if (emailPasswordError) setEmailPasswordError(undefined);
                  }}
                  error={emailPasswordError}
                  disabled={isUpdatingEmail}
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isUpdatingEmail}
                  disabled={isUpdatingEmail}
                >
                  Update email
                </Button>
              </div>
            </form>
          </div>

          <hr className="border-white/10" />

          {/* Password section */}
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="font-display text-base font-bold tracking-wide text-base-content uppercase">
                Password
              </h3>
              <p className="mt-1 text-sm text-base-content/70">
                Use at least 8 characters. Keep your account secure with a
                unique password.
              </p>
            </div>

            <form
              onSubmit={handleUpdatePassword}
              noValidate
              className="flex flex-col gap-4"
            >
              <InputPassword
                label="Current password"
                name="currentPassword"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (currentPasswordError) setCurrentPasswordError(undefined);
                }}
                error={currentPasswordError}
                disabled={isUpdatingPassword}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InputPassword
                  label="New password"
                  name="newPassword"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (newPasswordError) setNewPasswordError(undefined);
                  }}
                  error={newPasswordError}
                  disabled={isUpdatingPassword}
                />

                <InputPassword
                  label="Confirm new password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (confirmPasswordError)
                      setConfirmPasswordError(undefined);
                  }}
                  error={confirmPasswordError}
                  disabled={isUpdatingPassword}
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isUpdatingPassword}
                  disabled={isUpdatingPassword}
                >
                  Update password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Card>
    </section>
  );
}
