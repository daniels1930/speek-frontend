"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCheck, UserPlus } from "lucide-react";
import {
  selectHasHydrated,
  selectIsAuthenticated,
  useSessionStore,
} from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { profileService } from "../services/profile.service";

type FollowButtonProps = {
  userId: string;
  /** Id of the follow row when I already follow this user, null when I don't */
  initialFollowId: string | null;
  /** "Follow back" instead of "Follow" (followers list) */
  followBackLabel?: boolean;
  /** Tells the parent the new state (to update the followers count) */
  onChange?: (isFollowing: boolean) => void;
  size?: "sm" | "md";
};

/**
 * Optimistic UI: the button changes right away and goes back if the backend fails.
 */
export default function FollowButton({ userId, initialFollowId, followBackLabel = false, onChange, size = "md" }: FollowButtonProps) {
  const router = useRouter();
  const hasHydrated = useSessionStore(selectHasHydrated);
  const isAuthenticated = useSessionStore(selectIsAuthenticated);
  const showToast = useToastStore((state) => state.show);
  const [followId, setFollowId] = useState<string | null>(initialFollowId);
  const [isFollowing, setIsFollowing] = useState(Boolean(initialFollowId));
  const [isSending, setIsSending] = useState(false);

  async function toggle() {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (isSending) return;
    const wasFollowing = isFollowing;

    // 1. Change the screen first
    setIsFollowing(!wasFollowing);
    onChange?.(!wasFollowing);
    setIsSending(true);

    try {
      // 2. Then tell the backend
      if (wasFollowing && followId) {
        await profileService.unfollow(followId);
        setFollowId(null);
      } else {
        const follow = await profileService.follow(userId);
        setFollowId(follow.id);
      }
    } catch (err) {
      // 3. If it fails, undo the change and explain why
      setIsFollowing(wasFollowing);
      onChange?.(wasFollowing);
      showToast(err instanceof Error ? err.message : "Could not update. Please try again.", "error");
    } finally {
      setIsSending(false);
    }
  }

  const sizeClasses = size === "sm" ? "h-9 px-3 text-sm" : "h-11 px-4 text-sm";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!hasHydrated || isSending}
      aria-pressed={isFollowing}
      className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-field font-semibold transition active:scale-[0.98] ${sizeClasses} ${
        isFollowing ? "bg-base-300 text-base-content hover:bg-base-300/70" : "bg-base-content text-base-100 hover:bg-base-content/85"
      }`}
    >
      {size === "md" && (isFollowing ? <UserCheck aria-hidden size={16} /> : <UserPlus aria-hidden size={16} />)}
      {isFollowing ? "Following" : followBackLabel ? "Follow back" : "Follow"}
    </button>
  );
}
