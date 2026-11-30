"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorState } from "@/components";
import { useCartStore } from "@/features/cart";
import { useNotificationsStore } from "@/features/notifications";
import {
  selectHasHydrated,
  selectIsAuthenticated,
  selectLogout,
  selectUser,
  useSessionStore,
} from "@/shared/store/session.store";
import { settingsService } from "../services/settings.service";
import type { SettingsSectionId, UserSettingsProfile } from "../types";
import AccountSection from "./AccountSection";
import DangerZoneSection from "./DangerZoneSection";
import DeleteAccountModal from "./DeleteAccountModal";
import PreferencesSection from "./PreferencesSection";
import SettingsSidebar from "./SettingsSidebar";
import SettingsSkeleton from "./SettingsSkeleton";

type FetchState = {
  profile: UserSettingsProfile | null;
  isLoading: boolean;
  error: string | null;
};

export default function SettingsView() {
  const router = useRouter();
  const sessionHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const sessionUser = useSessionStore(selectUser);
  const logout = useSessionStore(selectLogout);

  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>("account");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // Local state only: GET /users/me is never stored in any global store
  const [state, setState] = useState<FetchState>({
    profile: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (!sessionHydrated) return;

    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;

    settingsService
      .getMyProfile()
      .then((data) => {
        if (cancelled) return;
        setState({
          profile: data,
          isLoading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : "Could not load your account settings. Please try again.";
        setState({
          profile: null,
          isLoading: false,
          error: message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [sessionHydrated, isAuthenticated, reloadTick]);

  function handleRetry() {
    setState({
      profile: null,
      isLoading: true,
      error: null,
    });
    setReloadTick((tick) => tick + 1);
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      useCartStore.getState().clear();
      useNotificationsStore.getState().clear();
      await logout();
      router.replace("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (!sessionHydrated || (isAuthenticated && state.isLoading)) {
    return <SettingsSkeleton />;
  }

  if (state.error) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col items-start gap-2">
          <div className="h-1 w-12 rounded-full bg-primary" />
          <h1 className="font-display text-3xl font-bold tracking-wider text-base-content uppercase italic sm:text-4xl">
            SETTINGS
          </h1>
          <p className="text-sm text-base-content/70">
            Manage your account, notifications and privacy.
          </p>
        </header>

        <ErrorState
          message={state.error}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  const currentEmail = state.profile?.email ?? sessionUser?.email ?? "";
  const notifyLikes = Boolean(state.profile?.notify_likes);
  const notifyComments = Boolean(state.profile?.notify_comments);
  const showEmail = Boolean(state.profile?.show_email);

  const vehiclesCount = Array.isArray(state.profile?.vehicles)
    ? state.profile.vehicles.length
    : undefined;
  const buildsCount = Array.isArray(state.profile?.builds)
    ? state.profile.builds.length
    : undefined;
  const postsCount = Array.isArray(state.profile?.posts)
    ? state.profile.posts.length
    : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Left-aligned title per Figma design */}
      <header className="mb-8 flex flex-col items-start gap-2 text-left">
        <div className="h-1 w-12 rounded-full bg-primary" />
        <h1 className="font-display text-3xl font-bold tracking-wider text-base-content uppercase italic sm:text-4xl">
          SETTINGS
        </h1>
        <p className="text-sm text-base-content/70">
          Manage your account, notifications and privacy.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left navigation column */}
        <div className="lg:col-span-3">
          <SettingsSidebar
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onLogout={handleLogout}
            isLoggingOut={isLoggingOut}
            onDeleteAccount={() => setIsDeleteModalOpen(true)}
          />
        </div>

        {/* Settings cards */}
        <div className="flex flex-col gap-6 lg:col-span-9">
          <AccountSection
            currentEmail={currentEmail}
            onEmailUpdated={(nextEmail) => {
              setState((prev) =>
                prev.profile
                  ? { ...prev, profile: { ...prev.profile, email: nextEmail } }
                  : prev,
              );
            }}
          />

          <PreferencesSection
            notifyLikes={notifyLikes}
            notifyComments={notifyComments}
            showEmail={showEmail}
            onUpdatePreference={(key, value) => {
              setState((prev) =>
                prev.profile
                  ? { ...prev, profile: { ...prev.profile, [key]: value } }
                  : prev,
              );
            }}
          />

          <DangerZoneSection
            onOpenDeleteModal={() => setIsDeleteModalOpen(true)}
          />
        </div>
      </div>

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        vehiclesCount={vehiclesCount}
        buildsCount={buildsCount}
        postsCount={postsCount}
      />
    </div>
  );
}
