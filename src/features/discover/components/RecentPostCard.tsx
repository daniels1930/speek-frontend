import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import UserProfileLink from "@/components/UserProfileLink";
import PhotoCarousel from "@/features/feed/components/PhotoCarousel";
import type { RecentPost } from "../types";

type RecentPostCardProps = {
  post: RecentPost;
};

function formatPostDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function RecentPostCard({ post }: RecentPostCardProps) {
  const photos = post.media.filter((item) => item.media_type === "photo");
  const context = [formatPostDate(post.created_at), post.group?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card>
      <div className="flex items-center gap-3 p-5">
        <Avatar name={post.user.name} src={post.user.picture} />
        <div className="min-w-0">
          <UserProfileLink
            userId={post.user.id}
            className="truncate font-semibold text-base-content hover:underline"
          >
            {post.user.name}{" "}
            <span className="text-sm font-normal text-base-content/70">
              @{post.user.username}
            </span>
          </UserProfileLink>
          <p className="text-sm text-base-content/60">{context}</p>
        </div>
      </div>

      {post.description && (
        <p className="px-5 pb-5 text-base leading-6">{post.description}</p>
      )}

      {photos.length > 0 && (
        <PhotoCarousel
          photos={photos}
          vehicleType={post.car?.type}
        />
      )}

      {post.car && (
        <p className="border-t border-base-300 px-5 py-3 text-sm font-semibold text-base-content/80">
          {post.car.brand} {post.car.model}
        </p>
      )}
    </Card>
  );
}
