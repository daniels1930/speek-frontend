"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, UserProfileLink } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import type { ModerationComment } from "../moderation-types";
import { moderationService } from "../services/moderation.service";
import AdminModal from "./AdminModal";
import {
  MODERATION_PAGE_SIZE,
  ModerationHeader,
  ModerationSearch,
  ResultNotice,
  RowActions,
  moderationDate,
  shorten,
} from "./ModerationParts";
import NumberedPagination from "./NumberedPagination";

// Figma "Comments · List": every comment with its post, newest first
export default function CommentsModeration() {
  const showToast = useToastStore((state) => state.show);
  const [comments, setComments] = useState<ModerationComment[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<ModerationComment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      setComments(await moderationService.listAllComments());
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the comments.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return comments;
    return comments.filter((comment) =>
      `${comment.content} ${comment.user.username} ${comment.user.name}`.toLowerCase().includes(term),
    );
  }, [comments, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / MODERATION_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageComments = filtered.slice((currentPage - 1) * MODERATION_PAGE_SIZE, currentPage * MODERATION_PAGE_SIZE);

  async function confirmDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await moderationService.deleteComment(toDelete.id);
      // Its replies go away too in the backend
      setComments((current) => current.filter((c) => c.id !== toDelete.id && c.parent_comment_id !== toDelete.id));
      setResult(`@${toDelete.user.username}'s comment has been deleted.`);
      setToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete the comment.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ModerationHeader title="Content moderation" active="comments" />
      <ModerationSearch
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      <p className="text-sm font-semibold">
        {filtered.length} {filtered.length === 1 ? "comment" : "comments"}
      </p>
      {result && <ResultNotice message={result} onClose={() => setResult(null)} />}

      {state === "loading" && <LoadingState label="Loading comments…" />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && filtered.length === 0 && (
        <EmptyState title="No results" description={query ? "No comments match your search." : "There are no comments yet."} />
      )}

      {state === "ready" && filtered.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-box border border-white/8">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-base-200 text-[11px] tracking-[0.14em] text-base-content/70 uppercase">
                <tr>
                  <th className="px-4 py-4 font-semibold">Comment</th>
                  <th className="px-4 py-4 font-semibold">Author</th>
                  <th className="px-4 py-4 font-semibold">Post</th>
                  <th className="px-4 py-4 font-semibold">Date</th>
                  <th className="px-4 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageComments.map((comment) => (
                  <tr key={comment.id} className="border-t border-white/8">
                    <td className="max-w-[360px] px-4 py-3">{shorten(comment.content)}</td>
                    <td className="px-4 py-3 font-semibold">
                      <UserProfileLink
                        userId={comment.user.id}
                        className="hover:underline"
                      >
                        @{comment.user.username}
                      </UserProfileLink>
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-base-content/75">
                      pub-{comment.post.id} · {shorten(comment.post.description, 40)}
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-base-content/70">
                      {moderationDate.format(new Date(comment.created_at))} · com-{comment.id}
                    </td>
                    <td className="px-4 py-3">
                      <RowActions detailHref={`/admin/posts?post=${comment.post.id}#comment-${comment.id}`} onDelete={() => setToDelete(comment)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-base-content/70">
              Page {currentPage} of {totalPages}
            </p>
            <NumberedPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}

      <AdminModal
        isOpen={Boolean(toDelete)}
        tone="danger"
        title="Delete comment"
        description={toDelete ? `@${toDelete.user.username}'s comment and its replies will be deleted. This action cannot be undone.` : ""}
        confirmLabel="Delete comment"
        confirmIcon={<Trash2 aria-hidden size={16} />}
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setToDelete(null)}
      />
    </div>
  );
}
