import Link from "next/link";
import type { ReactNode } from "react";
import { Bike, Bookmark, Car, Heart, MessageCircle, Share2 } from "lucide-react";
import Avatar from "@/components/avatar";
import { Card } from "@/components/Card";
import ListItem from "@/components/ListItem";
import UserProfileLink from "@/components/UserProfileLink";
import type { Post } from "../types";
import PhotoCarousel from "./PhotoCarousel";

interface PostCardProps {
  post: Post;
  onOpen?: (post: Post) => void;
  footer?: ReactNode;
}

function timeAgo(isoDate: string) {
  const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function PostCard({ post, onOpen, footer }: PostCardProps) {
  const photos = post.media.filter((m) => m.media_type === "photo");
  const { car, group, user } = post;
  const vehicleType = car?.type ?? "carro";
  const VehicleIcon = vehicleType === "moto" ? Bike : Car;
  const meta = [timeAgo(post.created_at), group?.name].filter(Boolean).join(" · ");

  return (
    <Card>
      <div
        onClick={() => onOpen?.(post)}
        className={onOpen ? "cursor-pointer" : ""}
      >
        <ListItem
          className="p-5"
          leading={<Avatar name={user.name} src={user.picture} />}
          title={
            <UserProfileLink
              userId={user.id}
              onClick={(event) => event.stopPropagation()}
              className="hover:underline"
            >
              {user.name}{" "}
              <span className="text-xs font-medium tracking-[0.12px] text-base-content/70">
                @{user.username}
              </span>
            </UserProfileLink>
          }
          subtitle={meta}
        />

        {post.description && (
          <p className="px-5 pb-5 text-base leading-6">{post.description}</p>
        )}

        {photos.length > 0 && <PhotoCarousel photos={photos} vehicleType={vehicleType} />}

        {car && (
          <div className="flex items-center gap-2 border-b border-base-300 px-5 py-3">
            <span className="flex h-6 items-center gap-1 rounded-selector bg-base-content/18 px-2 text-xs leading-4 font-semibold tracking-[0.96px] uppercase">
              <VehicleIcon className="size-4" aria-hidden="true" />
              {vehicleType === "moto" ? "Motorcycle" : "Car"}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-semibold">
              {car.brand} {car.model}
            </p>
            {car.user_id === user.id && (
              <span className="flex h-6 items-center rounded-selector border border-base-300 bg-neutral px-2 text-xs leading-4 font-semibold tracking-[0.96px] text-neutral-content uppercase">
                Owner
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 p-3 text-sm">
        <div className="flex h-9 items-center px-2">
          {footer ?? (
            <span className="flex items-center gap-1">
              <Heart className="size-5" /> {post.likes_count}
            </span>
          )}
        </div>
        <span className="flex h-9 items-center gap-1 px-2 text-base-content/70">
          <MessageCircle className="size-5" aria-hidden="true" /> {post.comments_count}
        </span>
        <div className="flex-1" />
        {/* Guardar y compartir todavía no existen: llevan a la página 404 */}
        <Link href="/saved" prefetch={false} aria-label="Save post" className="flex size-9 items-center justify-center rounded-sm hover:bg-base-content/10">
          <Bookmark className="size-5" aria-hidden="true" />
        </Link>
        <Link href="/share" prefetch={false} className="flex h-9 items-center gap-2 rounded-sm px-3 font-semibold tracking-[0.14px] hover:bg-base-content/10">
          <Share2 className="size-5" aria-hidden="true" />
          Share
        </Link>
      </div>
    </Card>
  );
}
