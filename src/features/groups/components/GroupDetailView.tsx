"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, LogOut, UsersRound } from "lucide-react";
import { Avatar, Button, Card, ConfirmModal, EmptyState, ErrorState, LoadingState, UserProfileLink } from "@/components";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { groupService } from "../services/group.service";
import type { Group, GroupMember, GroupPost } from "../types";

type GroupDetailResult =
  | {
      groupId: string;
      group: Group;
      members: GroupMember[];
      posts: GroupPost[];
    }
  | { groupId: string; error: string };

function GroupPostCard({ post }: { post: GroupPost }) {
  const photos = post.media.filter((item) => item.media_type === "photo");
  const videos = post.media.filter((item) => item.media_type === "video");

  return (
    <Card>
      <div className="flex items-center gap-3 p-5">
        <Avatar name={post.user.name} src={post.user.picture} />
        <div className="min-w-0">
          <UserProfileLink
            userId={post.user.id}
            className="truncate text-sm font-semibold hover:underline"
          >
            {post.user.name}{" "}
            <span className="font-medium text-base-content/65">@{post.user.username}</span>
          </UserProfileLink>
          <time
            dateTime={post.created_at}
            className="text-xs text-base-content/60"
          >
            {new Date(post.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </div>
      </div>

      {post.description && (
        <p className="px-5 pb-5 text-base leading-6">{post.description}</p>
      )}
      {photos.length > 0 && (
        <div className={`grid gap-1 ${photos.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {photos.map((photo, index) => (
            <Image
              key={photo.id}
              src={photo.media_url}
              alt={`${post.user.name}'s group post photo ${index + 1}`}
              width={720}
              height={540}
              unoptimized
              className="max-h-120 w-full object-cover"
            />
          ))}
        </div>
      )}
      {videos.length > 0 && (
        <p className="px-5 pb-5 text-sm text-base-content/65">
          {videos.length === 1 ? "Video attached" : `${videos.length} videos attached`}
        </p>
      )}
    </Card>
  );
}

export default function GroupDetailView({ groupId }: { groupId: string }) {
  const user = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);
  const [result, setResult] = useState<GroupDetailResult | null>(null);
  const [retry, setRetry] = useState(0);
  const [action, setAction] = useState<"join" | "leave" | null>(null);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);

  // El backend entrega los datos del grupo, miembros y publicaciones en rutas separadas.
  useEffect(() => {
    let active = true;
    Promise.all([
      groupService.getOne(groupId),
      groupService.getMembers(groupId),
      groupService.getPosts(groupId),
    ])
      .then(([group, members, posts]) => {
        if (active) setResult({ groupId, group, members, posts });
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            groupId,
            error: error instanceof Error ? error.message : "Could not load this group",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [groupId, retry]);

  const currentResult = result?.groupId === groupId ? result : null;

  function retryLoading() {
    setResult(null);
    setRetry((current) => current + 1);
  }

  async function joinGroup() {
    if (!currentResult || "error" in currentResult || action) return;
    setAction("join");
    try {
      const membership = await groupService.join(groupId);
      setResult((current) => {
        if (!current || current.groupId !== groupId || "error" in current) return current;
        if (current.members.some((item) => item.user_id === user?.id)) return current;
        return { ...current, members: [...current.members, membership] };
      });
      showToast(`You joined ${currentResult.group.name}`, "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not join this group", "error");
    } finally {
      setAction(null);
    }
  }

  async function leaveGroup() {
    if (!currentResult || "error" in currentResult || action) return;
    const membership = currentResult.members.find((item) => item.user_id === user?.id);
    if (!membership) return;

    setAction("leave");
    try {
      await groupService.leave(membership.id);
      setResult((current) => {
        if (!current || current.groupId !== groupId || "error" in current) return current;
        return {
          ...current,
          members: current.members.filter((item) => item.id !== membership.id),
        };
      });
      showToast(`You left ${currentResult.group.name}`, "success");
      setIsLeaveConfirmOpen(false);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not leave this group", "error");
    } finally {
      setAction(null);
    }
  }

  if (!currentResult) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <Link
          href="/groups"
          className="-ml-3 flex h-9 w-fit items-center gap-2 rounded-field px-3 text-sm font-semibold hover:bg-base-content/10"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to groups
        </Link>
        <LoadingState label="Loading group..." />
      </div>
    );
  }

  if ("error" in currentResult) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <Link
          href="/groups"
          className="-ml-3 flex h-9 w-fit items-center gap-2 rounded-field px-3 text-sm font-semibold hover:bg-base-content/10"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to groups
        </Link>
        <ErrorState message={currentResult.error} onRetry={retryLoading} />
      </div>
    );
  }

  const { group, members, posts } = currentResult;
  const membership = members.find((item) => item.user_id === user?.id);
  const isCreator = group.creator_id === user?.id;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <Link
        href="/groups"
        className="-ml-3 flex h-9 w-fit items-center gap-2 rounded-field px-3 text-sm font-semibold hover:bg-base-content/10"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to groups
      </Link>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {group.photo ? (
            <Image
              src={group.photo}
              alt=""
              width={160}
              height={160}
              unoptimized
              className="size-32 shrink-0 rounded-box object-cover sm:size-40"
            />
          ) : (
            <span className="grid size-32 shrink-0 place-items-center rounded-box bg-base-content/12 sm:size-40">
              <UsersRound className="size-12 text-base-content/60" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {group.related_brand && (
              <span className="badge badge-outline mb-3">{group.related_brand}</span>
            )}
            <h1 className="text-3xl leading-tight font-bold tracking-[-0.3px] sm:text-4xl">
              {group.name}
            </h1>
            {group.description && (
              <p className="mt-4 whitespace-pre-wrap leading-7 text-base-content/75">
                {group.description}
              </p>
            )}
            {group.creator && (
              <div className="mt-5 flex items-center gap-3">
                <Avatar name={group.creator.name} src={group.creator.picture} size="sm" />
                <p className="text-sm text-base-content/70">
                  Created by{" "}
                  <UserProfileLink
                    userId={group.creator.id}
                    className="font-semibold text-base-content hover:underline"
                  >
                    {group.creator.name}
                  </UserProfileLink>
                </p>
              </div>
            )}
          </div>
          {user?.id && (
            <div className="shrink-0">
              {isCreator ? (
                <span className="badge badge-outline">Creator</span>
              ) : membership ? (
                <Button
                  variant="outline"
                  disabled={action !== null}
                  isLoading={action === "leave"}
                  onClick={() => setIsLeaveConfirmOpen(true)}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Leave group
                </Button>
              ) : (
                <Button
                  disabled={action !== null}
                  isLoading={action === "join"}
                  onClick={() => void joinGroup()}
                >
                  Join group
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <section className="flex flex-col gap-4 lg:col-span-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl leading-[30px] font-semibold">Group posts</h2>
              <p className="pt-1 text-sm text-base-content/65">
                The latest updates from this community.
              </p>
            </div>
            <span className="text-sm text-base-content/60">{posts.length} posts</span>
          </div>
          {posts.length === 0 ? (
            <EmptyState
              title="No posts yet"
              description="Be the first to share something with this group."
            />
          ) : (
            <div className="flex flex-col gap-5">
              {posts.map((post) => (
                <GroupPostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div>
            <h2 className="text-2xl leading-[30px] font-semibold">Members</h2>
            <p className="pt-1 text-sm text-base-content/65">
              {members.length} {members.length === 1 ? "member" : "members"}
            </p>
          </div>
          {members.length === 0 ? (
            <EmptyState title="No members yet" />
          ) : (
            <Card className="divide-y divide-base-300">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 p-4">
                  <Avatar name={member.user.name} src={member.user.picture} size="sm" />
                  <UserProfileLink
                    userId={member.user.id}
                    className="min-w-0 hover:underline"
                  >
                    <p className="truncate text-sm font-semibold">{member.user.name}</p>
                    <p className="truncate text-xs text-base-content/65">
                      @{member.user.username}
                    </p>
                  </UserProfileLink>
                  {member.user_id === group.creator_id && (
                    <span className="badge badge-outline ml-auto">Creator</span>
                  )}
                </div>
              ))}
            </Card>
          )}
        </aside>
      </div>

      <ConfirmModal
        isOpen={isLeaveConfirmOpen}
        title="Leave this group?"
        message={`You will no longer see updates from ${group.name} in your communities.`}
        confirmLabel="Leave group"
        icon={<LogOut className="size-6" aria-hidden="true" />}
        isLoading={action === "leave"}
        onConfirm={leaveGroup}
        onCancel={() => {
          if (action !== "leave") setIsLeaveConfirmOpen(false);
        }}
      />
    </div>
  );
}
