"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { profileService } from "../services/profile.service";
import type { Profile } from "../types";
import FollowButton from "./FollowButton";
import ProfileView from "./ProfileView";

type LoadedProfile = { profile: Profile; followId: string | null };

// /users/[id]: someone else's public profile with the follow button
export default function UserProfile({ userId }: { userId: string }) {
  const router = useRouter();
  const me = useSessionStore(selectUser);
  const myId = me?.id ?? null;
  const [data, setData] = useState<LoadedProfile | null>(null);
  const [followersCount, setFollowersCount] = useState(0);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    setError("");
    setData(null);
    try {
      const [profile, follow] = await Promise.all([
        profileService.getUser(userId),
        myId ? profileService.findFollow(myId, userId) : Promise.resolve(null),
      ]);
      setData({ profile, followId: follow?.id ?? null });
      setFollowersCount(profile.followers_count);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (/not found/i.test(message)) setNotFound(true);
      else setError(message || "Could not load this profile.");
    }
  }, [userId, myId]);

  useEffect(() => {
    // My own id opens my profile, with the owner actions
    if (myId && myId === userId) {
      router.replace("/profile");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load, myId, userId, router]);

  if (notFound) return <EmptyState title="Rider not found" description="This account does not exist or was closed." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Loading profile…" />;

  return (
    <ProfileView
      profile={data.profile}
      isOwner={false}
      followersCount={followersCount}
      followButton={
        <FollowButton
          userId={userId}
          initialFollowId={data.followId}
          onChange={(isFollowing) => setFollowersCount((count) => count + (isFollowing ? 1 : -1))}
        />
      }
    />
  );
}
