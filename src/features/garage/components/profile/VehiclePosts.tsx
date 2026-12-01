"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import UserProfileLink from "@/components/UserProfileLink";
import { PostDetailModal, type Post } from "@/features/feed";
import { api } from "@/shared/lib/api";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import type { VehicleProfile } from "../../types";
import VehiclePhoto from "../VehiclePhoto";
import { H1 } from "./layout";

// GET /post/car/:id trae las publicaciones sin likes ni comentarios: esos los carga el modal al abrir
type CarPost = Omit<
  Post,
  "likes_count" | "comments_count" | "liked_by_me" | "car" | "group"
>;

function timeAgo(isoDate: string) {
  const minutes = Math.floor(
    (Date.now() - new Date(isoDate).getTime()) / 60000,
  );
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// Figma: 09 · Vehicle profile / Posts. Cuadrícula de fotos; al tocar una se abre el detalle
export default function VehiclePosts({ vehicle }: { vehicle: VehicleProfile }) {
  const [posts, setPosts] = useState<CarPost[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<Post | null>(null);
  const user = useSessionStore(selectUser);

  useEffect(() => {
    api
      .get<CarPost[]>(`/post/car/${encodeURIComponent(vehicle.id)}`)
      .then(setPosts)
      .catch((err: Error) => setError(err.message));
  }, [vehicle.id]);

  if (error) return <ErrorState message={error} />;
  if (!posts) return <LoadingState label="Loading posts…" />;
  if (posts.length === 0) {
    return (
      <EmptyState
        title="No posts yet"
        description="Posts about this vehicle will show up here."
      />
    );
  }

  // El modal espera una publicación completa del feed: se completa con el vehículo de este perfil
  function toPost(
    post: CarPost,
    counts: Pick<Post, "likes_count" | "comments_count" | "liked_by_me">,
  ): Post {
    return {
      ...post,
      car: {
        id: vehicle.id,
        user_id: vehicle.user_id,
        type: vehicle.type,
        name: vehicle.name,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        photo: vehicle.photo,
      },
      group: null,
      ...counts,
    };
  }

  // Esta lista no trae likes ni comentarios: se piden al abrir la publicación
  async function openPost(post: CarPost) {
    const id = encodeURIComponent(post.id);
    const [likes, comments] = await Promise.all([
      api
        .get<{ count: number; likes: { user_id: string }[] }>(
          `/likes/post/${id}`,
        )
        .catch(() => null),
      api
        .get<{ replies?: unknown[] }[]>(`/comments/post/${id}`)
        .catch(() => null),
    ]);
    setOpen(
      toPost(post, {
        likes_count: likes?.count ?? 0,
        // Comentarios y sus respuestas, igual que cuenta el feed
        comments_count: (comments ?? []).reduce(
          (total, comment) => total + 1 + (comment.replies?.length ?? 0),
          0,
        ),
        liked_by_me:
          !!user && !!likes?.likes.some((like) => like.user_id === user.id),
      }),
    );
  }

  return (
    <section aria-labelledby="vehicle-posts" className="flex flex-col gap-6">
      <h2 id="vehicle-posts" className={H1}>
        Posts
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-6">
        {posts.map((post) => {
          const photo = post.media.find(
            (media) => media.media_type === "photo",
          );
          return (
            <li key={post.id}>
              <div className="group relative aspect-square w-full overflow-hidden rounded-box bg-base-300 p-4">
                <button
                  type="button"
                  onClick={() => openPost(post)}
                  aria-label={`View post by ${post.user.name}`}
                  className="absolute inset-0 z-0 flex flex-col justify-end p-4 text-left outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                >
                {/* VehiclePhoto muestra el ícono si no hay foto o si no carga */}
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                  <VehiclePhoto
                    src={photo?.media_url ?? null}
                    alt=""
                    className="size-full"
                  />
                </div>
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,var(--color-base-100)_100%)]"
                />
                <span className="relative line-clamp-2 text-sm leading-5 font-semibold">
                  {post.description || "Photo"}
                </span>
                </button>
                <UserProfileLink
                  userId={post.user.id}
                  className="absolute right-4 bottom-4 z-10 text-xs leading-4 font-medium tracking-[0.12px] text-base-content/70 hover:underline"
                >
                  @{post.user.username} · {timeAgo(post.created_at)}
                </UserProfileLink>
              </div>
            </li>
          );
        })}
      </ul>

      <PostDetailModal
        post={open}
        isOpen={open !== null}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
