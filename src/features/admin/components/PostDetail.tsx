"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Avatar, EmptyState, ErrorState, LoadingState, UserProfileLink } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import type { ModerationComment, ModerationPost } from "../moderation-types";
import { moderationService } from "../services/moderation.service";
import AdminModal from "./AdminModal";
import { moderationDate } from "./ModerationParts";

type PostDetailProps = {
  postId: string;
  /** Tells the list which message to show after deleting */
  onDeleted: (message: string) => void;
};

type Loaded = { post: ModerationPost; comments: ModerationComment[] };

// Figma "Posts · Detail": the post, its photo, its comments and the delete buttons
export default function PostDetail({ postId, onDeleted }: PostDetailProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.show);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [target, setTarget] = useState<{ type: "post" } | { type: "comment"; comment: ModerationComment } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const post = await moderationService.getPost(postId);
      setData({ post, comments: await moderationService.listPostComments(post) });
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (/not found/i.test(message)) setNotFound(true);
      else setError(message || "Could not load the post.");
    }
  }, [postId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function confirmDelete() {
    if (!data || !target) return;
    setIsDeleting(true);
    try {
      if (target.type === "post") {
        await moderationService.deletePost(data.post.id);
        onDeleted(`@${data.post.user.username}'s post has been deleted.`);
        router.push("/admin/posts");
      } else {
        await moderationService.deleteComment(target.comment.id);
        // Deleting a comment also removes its replies in the backend
        const removed = new Set([target.comment.id]);
        const remaining = data.comments.filter((comment) => {
          if (removed.has(comment.id) || (comment.parent_comment_id && removed.has(comment.parent_comment_id))) {
            removed.add(comment.id);
            return false;
          }
          return true;
        });
        setData({ ...data, comments: remaining });
        onDeleted(`@${target.comment.user.username}'s comment has been deleted.`);
      }
      setTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete it.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const backLink = (
    <Link href="/admin/posts" className="w-fit rounded-field bg-base-200 px-5 py-3 text-sm font-semibold hover:bg-base-300">
      Back to posts
    </Link>
  );

  if (notFound) {
    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <EmptyState title="Post not found" description="It may have been deleted already." />
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Loading post…" />;

  const { post, comments } = data;
  const photo = post.media.find((media) => media.media_type === "photo");
  const context = [post.group?.name, post.car ? [`${post.car.brand} ${post.car.model}`, post.car.year].filter(Boolean).join(" · ") : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-6">
      {backLink}
      <article className="flex flex-col gap-4 rounded-box border border-white/8 bg-base-200 p-6">
        <header className="flex items-center gap-3">
          <Avatar name={post.user.name} src={post.user.picture} />
          <div className="flex flex-col">
            <UserProfileLink
              userId={post.user.id}
              className="text-sm font-semibold hover:underline"
            >
              {post.user.name} · @{post.user.username}
            </UserProfileLink>
            <span className="text-xs text-base-content/60">
              {moderationDate.format(new Date(post.created_at))} · pub-{post.id}
            </span>
          </div>
        </header>
        {post.description && <p>{post.description}</p>}
        {photo && (
          <div className="relative aspect-[16/7] w-full overflow-hidden rounded-box bg-linear-to-br from-base-300 to-primary/30">
            <Image src={photo.media_url} alt="" fill unoptimized className="object-cover" />
          </div>
        )}
        {context && <p className="text-sm text-base-content/70">{context}</p>}
        <p className="text-sm">
          {comments.length} {comments.length === 1 ? "comment" : "comments"} · {post.media.length} {post.media.length === 1 ? "media file" : "media files"}
        </p>
        <button
          type="button"
          onClick={() => setTarget({ type: "post" })}
          className="w-fit cursor-pointer rounded-field bg-error px-5 py-3 text-sm font-semibold text-error-content hover:bg-error/85"
        >
          Delete post
        </button>

        <h2 className="mt-2 text-xl font-semibold">Post comments</h2>
        {comments.length === 0 ? (
          <p className="text-sm text-base-content/60">This post has no comments.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {comments.map((comment) => (
              <li key={comment.id} id={`comment-${comment.id}`} className={`flex gap-3 ${comment.parent_comment_id ? "pl-10" : ""}`}>
                <Avatar name={comment.user.name} src={comment.user.picture} />
                <div className="flex flex-1 flex-col gap-2 rounded-box border border-white/10 p-3">
                  <p className="text-sm">
                    <UserProfileLink
                      userId={comment.user.id}
                      className="font-semibold hover:underline"
                    >
                      {comment.user.name}
                    </UserProfileLink>{" "}
                    <span className="text-xs text-base-content/60">{moderationDate.format(new Date(comment.created_at))}</span>
                  </p>
                  <p className="text-sm">{comment.content}</p>
                  <button
                    type="button"
                    onClick={() => setTarget({ type: "comment", comment })}
                    className="flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-error hover:underline"
                  >
                    <Trash2 aria-hidden size={14} /> Delete comment
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>

      <AdminModal
        isOpen={Boolean(target)}
        tone="danger"
        title={target?.type === "comment" ? "Delete comment" : "Delete post"}
        description={
          target?.type === "comment"
            ? `@${target.comment.user.username}'s comment and its replies will be deleted. This action cannot be undone.`
            : `@${post.user.username}'s post will be deleted with its photos, likes and comments. This action cannot be undone.`
        }
        confirmLabel={target?.type === "comment" ? "Delete comment" : "Delete post"}
        confirmIcon={<Trash2 aria-hidden size={16} />}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setTarget(null)}
      />
    </div>
  );
}
