"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Button from "@/components/button";
import { AlertIcon } from "@/components/icons";
import InputPassword from "@/components/input-password";
import Modal from "@/components/modal";
import { useCartStore } from "@/features/cart";
import { useNotificationsStore } from "@/features/notifications";
import { useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import {
  isWrongPasswordError,
  settingsService,
} from "../services/settings.service";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehiclesCount?: number;
  buildsCount?: number;
  postsCount?: number;
}

export default function DeleteAccountModal({
  isOpen,
  onClose,
  vehiclesCount,
  buildsCount,
  postsCount,
}: DeleteAccountModalProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [isDeleting, setIsDeleting] = useState(false);

  const hasCounts =
    typeof vehiclesCount === "number" &&
    typeof buildsCount === "number" &&
    typeof postsCount === "number";

  function handleClose() {
    if (isDeleting) return;
    setPassword("");
    setPasswordError(undefined);
    onClose();
  }

  async function handleConfirmDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDeleting) return;

    setPasswordError(undefined);

    if (!password) {
      setPasswordError("Enter your current password");
      return;
    }

    setIsDeleting(true);
    try {
      await settingsService.closeAccount({
        password,
        confirm: true,
      });

      // Clear cart, notifications, and session locally even if /auth/logout is not called or fails
      useCartStore.getState().clear();
      useNotificationsStore.getState().clear();
      useSessionStore.getState().clearSession();

      useToastStore
        .getState()
        .show("Your account has been deleted.", "info");
      router.replace("/login");
    } catch (err) {
      if (isWrongPasswordError(err)) {
        setPasswordError("Wrong current password");
      } else {
        const message =
          err instanceof Error
            ? err.message
            : "Could not delete your account. Please try again.";
        useToastStore.getState().show(message, "error");
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Delete your account?">
      <form onSubmit={handleConfirmDelete} noValidate className="flex flex-col gap-5">
        {/* Red warning banner */}
        <div className="flex items-start gap-3 rounded-box border border-error/40 bg-error/10 p-4 text-sm text-error">
          <AlertIcon size={20} className="mt-0.5 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-semibold">This action cannot be undone.</p>
            <p className="text-xs text-base-content/80">
              {hasCounts
                ? `Deleting your account permanently removes your profile, ${vehiclesCount} ${vehiclesCount === 1 ? "vehicle" : "vehicles"}, ${buildsCount} ${buildsCount === 1 ? "build" : "builds"} and ${postsCount} ${postsCount === 1 ? "post" : "posts"} for good.`
                : "Deleting your account permanently removes your profile, vehicles, builds and posts for good."}
            </p>
          </div>
        </div>

        <InputPassword
          label="Current password"
          name="deleteAccountPassword"
          placeholder="Confirm with your current password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (passwordError) setPasswordError(undefined);
          }}
          error={passwordError}
          disabled={isDeleting}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            size="sm"
            isLoading={isDeleting}
            disabled={isDeleting}
          >
            Delete account
          </Button>
        </div>
      </form>
    </Modal>
  );
}
