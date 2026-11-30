"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Avatar, EmptyState, ErrorState, LoadingState } from "@/components";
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

// Figma "Publicaciones · Detalle": the post, its photo, its comments and the delete buttons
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
      else setError(message || "No se pudo cargar la publicación.");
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
        onDeleted(`La publicación de @${data.post.user.username} se ha eliminado.`);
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
        onDeleted(`El comentario de @${target.comment.user.username} se ha eliminado.`);
      }
      setTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "No se pudo eliminar.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const backLink = (
    <Link href="/admin/posts" className="w-fit rounded-field bg-base-200 px-5 py-3 text-sm font-semibold hover:bg-base-300">
      Volver a publicaciones
    </Link>
  );

  if (notFound) {
    return (
      <div className="flex flex-col gap-6">
        {backLink}
        <EmptyState title="Publicación no encontrada" description="Puede que ya se haya eliminado." />
      </div>
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Cargando publicación…" />;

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
            <span className="text-sm font-semibold">
              {post.user.name} · @{post.user.username}
            </span>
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
          {comments.length} comentarios · {post.media.length} {post.media.length === 1 ? "archivo multimedia" : "archivos multimedia"}
        </p>
        <button
          type="button"
          onClick={() => setTarget({ type: "post" })}
          className="w-fit cursor-pointer rounded-field bg-error px-5 py-3 text-sm font-semibold text-error-content hover:bg-error/85"
        >
          Eliminar publicación
        </button>

        <h2 className="mt-2 text-xl font-semibold">Comentarios de la publicación</h2>
        {comments.length === 0 ? (
          <p className="text-sm text-base-content/60">Esta publicación no tiene comentarios.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {comments.map((comment) => (
              <li key={comment.id} id={`comment-${comment.id}`} className={`flex gap-3 ${comment.parent_comment_id ? "pl-10" : ""}`}>
                <Avatar name={comment.user.name} src={comment.user.picture} />
                <div className="flex flex-1 flex-col gap-2 rounded-box border border-white/10 p-3">
                  <p className="text-sm">
                    <span className="font-semibold">{comment.user.name}</span>{" "}
                    <span className="text-xs text-base-content/60">{moderationDate.format(new Date(comment.created_at))}</span>
                  </p>
                  <p className="text-sm">{comment.content}</p>
                  <button
                    type="button"
                    onClick={() => setTarget({ type: "comment", comment })}
                    className="flex w-fit cursor-pointer items-center gap-1.5 text-xs font-semibold text-error hover:underline"
                  >
                    <Trash2 aria-hidden size={14} /> Eliminar comentario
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
        title={target?.type === "comment" ? "Eliminar comentario" : "Eliminar publicación"}
        description={
          target?.type === "comment"
            ? `Se eliminará el comentario de @${target.comment.user.username} y sus respuestas. Esta acción no se puede deshacer.`
            : `Se eliminará la publicación de @${post.user.username} con sus fotos, likes y comentarios. Esta acción no se puede deshacer.`
        }
        confirmLabel={target?.type === "comment" ? "Eliminar comentario" : "Eliminar publicación"}
        confirmIcon={<Trash2 aria-hidden size={16} />}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setTarget(null)}
      />
    </div>
  );
}
