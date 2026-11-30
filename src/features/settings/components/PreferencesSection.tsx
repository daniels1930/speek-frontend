"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { useToastStore } from "@/shared/store/toast.store";
import { settingsService } from "../services/settings.service";

interface PreferencesSectionProps {
  notifyLikes: boolean;
  notifyComments: boolean;
  showEmail: boolean;
  onUpdatePreference: (
    key: "notify_likes" | "notify_comments" | "show_email",
    value: boolean,
  ) => void;
}

type ToggleRowProps = {
  label: string;
  description?: string;
  checked: boolean;
  disabled: boolean;
  onChange: (nextChecked: boolean) => void;
};

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: ToggleRowProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-box border border-white/8 bg-base-300/40 px-4 py-3.5 transition-colors hover:border-white/15">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-base-content">{label}</span>
        {description && (
          <span className="text-xs text-base-content/65">{description}</span>
        )}
      </div>

      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="toggle toggle-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
      />
    </label>
  );
}

export default function PreferencesSection({
  notifyLikes,
  notifyComments,
  showEmail,
  onUpdatePreference,
}: PreferencesSectionProps) {
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});

  async function handleNotificationToggle(
    key: "notify_likes" | "notify_comments",
    nextValue: boolean,
  ) {
    if (pendingKeys[key]) return;

    const previousValue =
      key === "notify_likes" ? notifyLikes : notifyComments;

    // Optimistic update
    onUpdatePreference(key, nextValue);
    setPendingKeys((prev) => ({ ...prev, [key]: true }));

    try {
      const updated = await settingsService.updateNotificationSettings({
        [key]: nextValue,
      });
      if (typeof updated?.[key] === "boolean") {
        onUpdatePreference(key, updated[key]);
      }
    } catch (err) {
      // Rollback optimistic update on failure
      onUpdatePreference(key, previousValue);
      const message =
        err instanceof Error
          ? err.message
          : "Could not update notification settings.";
      useToastStore.getState().show(message, "error");
    } finally {
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handlePrivacyToggle(nextValue: boolean) {
    const key = "show_email";
    if (pendingKeys[key]) return;

    const previousValue = showEmail;

    // Optimistic update
    onUpdatePreference(key, nextValue);
    setPendingKeys((prev) => ({ ...prev, [key]: true }));

    try {
      const updated = await settingsService.updatePrivacy({
        show_email: nextValue,
      });
      if (typeof updated?.show_email === "boolean") {
        onUpdatePreference(key, updated.show_email);
      }
    } catch (err) {
      // Rollback optimistic update on failure
      onUpdatePreference(key, previousValue);
      const message =
        err instanceof Error
          ? err.message
          : "Could not update privacy settings.";
      useToastStore.getState().show(message, "error");
    } finally {
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  return (
    <>
      {/* Notifications card */}
      <section id="notifications" className="scroll-mt-24">
        <Card className="border border-white/10 bg-base-200/90 p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-base-content uppercase">
                Notifications
              </h2>
              <p className="mt-1 text-sm text-base-content/70">
                Choose which activity triggers in-app notifications.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <ToggleRow
                label="Likes on my posts and builds"
                checked={notifyLikes}
                disabled={Boolean(pendingKeys.notify_likes)}
                onChange={(checked) =>
                  handleNotificationToggle("notify_likes", checked)
                }
              />

              <ToggleRow
                label="Comments on my posts and builds"
                checked={notifyComments}
                disabled={Boolean(pendingKeys.notify_comments)}
                onChange={(checked) =>
                  handleNotificationToggle("notify_comments", checked)
                }
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Privacy card */}
      <section id="privacy" className="scroll-mt-24">
        <Card className="border border-white/10 bg-base-200/90 p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-base-content uppercase">
                Privacy
              </h2>
              <p className="mt-1 text-sm text-base-content/70">
                Control what information is visible on your public profile.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <ToggleRow
                label="Show my email on my public profile"
                checked={showEmail}
                disabled={Boolean(pendingKeys.show_email)}
                onChange={handlePrivacyToggle}
              />
            </div>
          </div>
        </Card>
      </section>
    </>
  );
}
