import { Bookmark, X } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import UserProfileLink from "@/components/UserProfileLink";
import PhotoCarousel from "@/features/feed/components/PhotoCarousel";
import type { SavedPostRecord } from "../types";

type SavedPostCardProps = {
  savedPost: SavedPostRecord;
  isRemoving: boolean;
  onRemove: (postId: string) => void;
};

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function SavedPostCard({
  savedPost,
  isRemoving,
  onRemove,
}: SavedPostCardProps) {
  const post = savedPost.post;
  const photos = post.media.filter((item) => item.media_type === "photo");
  const username = post.user.username;

  return (
    <Card>
      <div className="flex items-center gap-3 p-5">
        <Avatar name={username} src={post.user.picture} />
        <div className="min-w-0 flex-1">
          <UserProfileLink
            userId={post.user.id}
            className="truncate font-semibold text-base-content hover:underline"
          >
            @{username}
          </UserProfileLink>
          <p className="text-sm text-base-content/60">
            Posted {formatDate(post.created_at)} · Saved{" "}
            {formatDate(savedPost.created_at)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(savedPost.post_id)}
          disabled={isRemoving}
          aria-label={`Remove post by @${username} from saved posts`}
          className="btn btn-ghost btn-sm gap-2 text-base-content/70 hover:text-error"
        >
          {isRemoving ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <>
              <Bookmark className="size-4" aria-hidden="true" />
              <span>Remove</span>
              <X className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {post.description && (
        <p className="px-5 pb-5 text-base leading-6">{post.description}</p>
      )}

      {photos.length > 0 && <PhotoCarousel photos={photos} />}
    </Card>
  );
}
