"use client";

import { useCallback, useEffect, useState } from "react";
import { ErrorState, LoadingState } from "@/components";
import { profileService } from "../services/profile.service";
import type { Profile } from "../types";
import ProfileView from "./ProfileView";

// /profile: reads GET /users/me with the session token
export default function MyProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setProfile(null);
    try {
      setProfile(await profileService.getMe());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your profile.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!profile) return <LoadingState label="Loading your profile…" />;

  return <ProfileView profile={profile} isOwner followersCount={profile.followers_count} />;
}
