"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, UserProfileLink } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import type { ModerationPost } from "../moderation-types";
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
import PostDetail from "./PostDetail";

function contextOf(post: ModerationPost) {
  const vehicle = post.car ? [`${post.car.brand} ${post.car.model}`, post.car.year].filter(Boolean).join(" · ") : null;
  return [post.group?.name ?? "General community", vehicle ?? "No linked vehicle"].join(" · ");
}

// /admin/posts (list) and /admin/posts?post=ID (detail). The detail id lives in the URL, so it uses useSearchParams
export default function PostsModeration() {
  const searchParams = useSearchParams();
  const detailId = searchParams.get("post");
  const showToast = useToastStore((state) => state.show);

  const [posts, setPosts] = useState<ModerationPost[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<ModerationPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      setPosts(await moderationService.listPosts());
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the posts.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((post) =>
      `${post.description ?? ""} ${post.user.username} ${post.user.name}`.toLowerCase().includes(term),
    );
  }, [posts, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / MODERATION_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagePosts = filtered.slice((currentPage - 1) * MODERATION_PAGE_SIZE, currentPage * MODERATION_PAGE_SIZE);

  async function confirmDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await moderationService.deletePost(toDelete.id);
      setPosts((current) => current.filter((post) => post.id !== toDelete.id));
      setResult(`@${toDelete.user.username}'s post has been deleted.`);
      setToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete the post.", "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const deleteModal = (
    <AdminModal
      isOpen={Boolean(toDelete)}
      tone="danger"
      title="Delete post"
      description={
        toDelete
          ? `@${toDelete.user.username}'s post will be deleted with its photos, likes and comments. This action cannot be undone.`
          : ""
      }
      confirmLabel="Delete post"
      confirmIcon={<Trash2 aria-hidden size={16} />}
      isLoading={isDeleting}
      onConfirm={confirmDelete}
      onCancel={() => !isDeleting && setToDelete(null)}
    />
  );

  if (detailId) {
    return (
      <div className="flex flex-col gap-6">
        <ModerationHeader title="Post details" active="posts" />
        {result && <ResultNotice message={result} onClose={() => setResult(null)} />}
        <PostDetail
          key={detailId}
          postId={detailId}
          onDeleted={(message) => {
            setResult(message);
            // Refresh the list behind, so the deleted post or counts are not stale when going back
            void load();
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ModerationHeader title="Content moderation" active="posts" />
      <ModerationSearch
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      <p className="text-sm font-semibold">
        {filtered.length} {filtered.length === 1 ? "post" : "posts"}
      </p>
      {result && <ResultNotice message={result} onClose={() => setResult(null)} />}

      {state === "loading" && <LoadingState label="Loading posts…" />}
      {state === "error" && <ErrorState message={error} onRetry={load} />}
      {state === "ready" && filtered.length === 0 && (
        <EmptyState title="No results" description={query ? "No posts match your search." : "There are no posts yet."} />
      )}

      {state === "ready" && filtered.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-box border border-white/8">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-base-200 text-[11px] tracking-[0.14em] text-base-content/70 uppercase">
                <tr>
                  <th className="px-4 py-4 font-semibold">Post</th>
                  <th className="px-4 py-4 font-semibold">Author</th>
                  <th className="px-4 py-4 font-semibold">Group / vehicle</th>
                  <th className="px-4 py-4 font-semibold">Date</th>
                  <th className="px-4 py-4 font-semibold">Likes</th>
                  <th className="px-4 py-4 font-semibold">Comments</th>
                  <th className="px-4 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagePosts.map((post) => (
                  <tr key={post.id} className="border-t border-white/8">
                    <td className="max-w-[380px] px-4 py-3">{shorten(post.description)}</td>
                    <td className="px-4 py-3 font-semibold">
                      <UserProfileLink
                        userId={post.user.id}
                        className="hover:underline"
                      >
                        @{post.user.username}
                      </UserProfileLink>
                    </td>
                    <td className="px-4 py-3 text-base-content/75">{contextOf(post)}</td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-base-content/70">{moderationDate.format(new Date(post.created_at))}</td>
                    <td className="px-4 py-3">{post.likes_count ?? 0}</td>
                    <td className="px-4 py-3">{post.comments_count ?? 0}</td>
                    <td className="px-4 py-3">
                      <RowActions detailHref={`/admin/posts?post=${post.id}`} onDelete={() => setToDelete(post)} />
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
      {deleteModal}
    </div>
  );
}
