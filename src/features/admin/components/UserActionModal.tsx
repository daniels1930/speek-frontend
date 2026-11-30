"use client";

import { useState } from "react";
import { Info, Trash2 } from "lucide-react";
import type { AdminUser, UserAction } from "../types";
import AdminModal from "./AdminModal";

// The backend has two roles; the Figma "Moderator" does not exist there yet
const ROLE_OPTIONS = [
  { value: "user", label: "User", description: "Takes part in the community." },
  { value: "admin", label: "Admin", description: "Full access to the panel." },
];

type UserActionModalProps = {
  action: UserAction | null;
  user: AdminUser | null;
  isLoading: boolean;
  onConfirm: (action: UserAction, user: AdminUser, role?: string) => void;
  onCancel: () => void;
};

// One modal per action. The parent gives it a key per user, so the typed text and the chosen role reset
export default function UserActionModal({ action, user, isLoading, onConfirm, onCancel }: UserActionModalProps) {
  const [typed, setTyped] = useState("");
  const [role, setRole] = useState(user?.role?.role_name ?? "user");

  if (!action || !user) return null;
  const handle = `@${user.username}`;

  if (action === "suspend") {
    return (
      <AdminModal
        isOpen
        tone="warning"
        title={`Suspend ${handle}`}
        description={`${handle} will not be able to log in or post while the account is suspended. You can reactivate it any time.`}
        confirmLabel="Suspend account"
        isLoading={isLoading}
        onConfirm={() => onConfirm("suspend", user)}
        onCancel={onCancel}
      />
    );
  }

  if (action === "reactivate") {
    return (
      <AdminModal
        isOpen
        tone="info"
        title={`Reactivate ${handle}`}
        description={`${handle} will be able to log in again and use the community as usual.`}
        confirmLabel="Reactivate account"
        isLoading={isLoading}
        onConfirm={() => onConfirm("reactivate", user)}
        onCancel={onCancel}
      />
    );
  }

  if (action === "delete") {
    // Figma: no match keeps the button disabled; an exact match enables it
    const matches = typed.trim() === handle || typed.trim() === user.username;
    return (
      <AdminModal
        isOpen
        tone="danger"
        title="Delete account permanently"
        description={`This action cannot be undone. ${handle} and all their data will be permanently deleted: posts, comments, likes and any other activity.`}
        confirmLabel="Delete permanently"
        confirmIcon={<Trash2 aria-hidden size={16} />}
        confirmDisabled={!matches}
        isLoading={isLoading}
        onConfirm={() => matches && onConfirm("delete", user)}
        onCancel={onCancel}
      >
        <label className="mt-2 flex flex-col gap-2 text-sm">
          <span>
            Type {handle} <span className="text-error">*</span>
          </span>
          <input
            autoFocus
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            aria-invalid={typed.length > 0 && !matches}
            className={`h-12 rounded-field border bg-base-100 px-4 outline-none ${
              typed.length > 0 && !matches ? "border-error" : "border-base-300 focus:border-primary"
            }`}
          />
          <span className={`text-xs ${typed.length > 0 && !matches ? "text-error" : "text-base-content/60"}`}>
            {typed.length > 0 && !matches
              ? "The username does not match."
              : "Type the exact username to enable deletion."}
          </span>
        </label>
      </AdminModal>
    );
  }

  // Change role
  const currentRole = user.role?.role_name ?? "user";
  return (
    <AdminModal
      isOpen
      tone="info"
      title={`Change ${handle}'s role`}
      description="Choose the new role for this user."
      confirmLabel="Confirm"
      confirmDisabled={role === currentRole}
      isLoading={isLoading}
      onConfirm={() => onConfirm("role", user, role)}
      onCancel={onCancel}
    >
      <div role="radiogroup" aria-label="Role" className="flex flex-col gap-3">
        {ROLE_OPTIONS.map((option) => {
          const isSelected = role === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setRole(option.value)}
              className={`flex cursor-pointer items-center gap-4 rounded-box border p-4 text-left ${
                isSelected ? "border-primary bg-primary/5" : "border-transparent bg-base-300/60 hover:bg-base-300"
              }`}
            >
              <span className={`size-5 shrink-0 rounded-full ${isSelected ? "border-[6px] border-primary bg-white" : "bg-base-100"}`} />
              <span className="flex flex-col">
                <span className="text-sm font-medium">{option.label}</span>
                <span className="text-sm text-base-content/70">{option.description}</span>
              </span>
            </button>
          );
        })}
      </div>
      {role === "admin" && currentRole !== "admin" && (
        <div className="flex gap-3 rounded-box bg-info p-4 text-info-content">
          <Info aria-hidden size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Full access</p>
            <p className="text-sm">Admin selected. {handle} will have full access to this panel.</p>
          </div>
        </div>
      )}
    </AdminModal>
  );
}
