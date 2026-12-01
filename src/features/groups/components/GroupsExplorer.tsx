"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { LogOut, Plus, Search, UsersRound } from "lucide-react";
import { Button, Card, ConfirmModal, EmptyState, ErrorState, InputText, LoadingState, UserProfileLink } from "@/components";
import { selectHasHydrated, selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { groupService } from "../services/group.service";
import type { Group, GroupMember } from "../types";

type GroupsResult = {
  key: string;
  groups?: Group[];
  memberships?: GroupMember[];
  error?: string;
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export default function GroupsExplorer() {
  const user = useSessionStore(selectUser);
  const hasHydrated = useSessionStore(selectHasHydrated);
  const userId = user?.id;
  const showToast = useToastStore((state) => state.show);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<GroupsResult | null>(null);
  const [actionGroupId, setActionGroupId] = useState<string | null>(null);
  const [leaveTarget, setLeaveTarget] = useState<{ group: Group; membership: GroupMember } | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  const resultKey = `${userId ?? "anonymous"}:${search}`;

  // Lista y membresías se cargan juntas para mostrar las acciones correctas en cada grupo.
  useEffect(() => {
    if (!hasHydrated || !userId) return;
    let active = true;

    Promise.all([groupService.getAll(search), groupService.getMemberships(userId)])
      .then(([groups, memberships]) => {
        if (active) setResult({ key: resultKey, groups, memberships });
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            key: resultKey,
            error: error instanceof Error ? error.message : "Could not load groups",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, userId, search, retry, resultKey]);

  const currentResult = result?.key === resultKey ? result : null;
  const groups = currentResult?.groups ?? [];
  const memberships = currentResult?.memberships ?? [];
  const error = currentResult?.error ?? null;
  const isLoading = !hasHydrated || Boolean(userId && !currentResult);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  function retryLoading() {
    setResult(null);
    setRetry((current) => current + 1);
  }

  async function joinGroup(group: Group) {
    if (actionGroupId) return;
    setActionGroupId(group.id);
    try {
      const membership = await groupService.join(group.id);
      setResult((current) => {
        if (!current || current.key !== resultKey) return current;
        if (current.memberships?.some((item) => item.group_id === group.id)) return current;
        return { ...current, memberships: [...(current.memberships ?? []), membership] };
      });
      showToast(`You joined ${group.name}`, "success");
    } catch (requestError) {
      showToast(
        requestError instanceof Error ? requestError.message : "Could not join this group",
        "error",
      );
    } finally {
      setActionGroupId(null);
    }
  }

  function requestLeave(group: Group) {
    const membership = memberships.find((item) => item.group_id === group.id);
    if (membership) setLeaveTarget({ group, membership });
  }

  async function leaveGroup() {
    if (!leaveTarget || isLeaving) return;
    setIsLeaving(true);
    setActionGroupId(leaveTarget.group.id);
    try {
      await groupService.leave(leaveTarget.membership.id);
      setResult((current) => {
        if (!current || current.key !== resultKey) return current;
        return {
          ...current,
          memberships: (current.memberships ?? []).filter(
            (item) => item.id !== leaveTarget.membership.id,
          ),
        };
      });
      showToast(`You left ${leaveTarget.group.name}`, "success");
      setLeaveTarget(null);
    } catch (requestError) {
      showToast(
        requestError instanceof Error ? requestError.message : "Could not leave this group",
        "error",
      );
    } finally {
      setActionGroupId(null);
      setIsLeaving(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header className="flex flex-col gap-6">
        <span className="h-1 w-14 rounded-full bg-primary" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[40px] leading-tight font-bold tracking-[-0.48px] uppercase italic lg:text-5xl lg:leading-[52px]">
              Groups
            </h1>
            <p className="pt-3 text-lg leading-7 text-base-content/70">
              Find a community that shares your passion.
            </p>
          </div>
          <Link
            href="/groups/new"
            className="btn h-13 rounded-field bg-base-content px-5 font-semibold text-base-100 hover:bg-base-content/85"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create group
          </Link>
        </div>
      </header>

      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={submitSearch}>
        <InputText
          label="Search groups"
          value={searchInput}
          onChange={(event) => setSearchInput(event.currentTarget.value)}
          placeholder="Search by name, description, or brand"
          icon={<Search className="size-4" aria-hidden="true" />}
          className="flex-1"
        />
        <Button type="submit" className="sm:mt-7">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      {isLoading ? (
        <LoadingState label="Loading groups..." />
      ) : error ? (
        <ErrorState message={error} onRetry={retryLoading} />
      ) : groups.length === 0 ? (
        <EmptyState
          title={search ? "No groups found" : "No groups yet"}
          description={
            search
              ? "Try another name, description, or brand."
              : "Create a group and bring your community together."
          }
          action={
            <Link
              href="/groups/new"
              className="btn btn-outline h-9 rounded-field border-base-300 px-3 text-sm font-semibold"
            >
              Create group
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {groups.map((group) => {
            const membership = memberships.find((item) => item.group_id === group.id);
            const isCreator = group.creator_id === userId;

            return (
              <Card key={group.id} className="flex flex-col gap-5 p-5">
                <div className="flex items-start gap-4">
                  <Link
                    href={`/groups/${encodeURIComponent(group.id)}`}
                    className="flex min-w-0 flex-1 items-start gap-4"
                  >
                    {group.photo ? (
                      <Image
                        src={group.photo}
                        alt=""
                        width={64}
                        height={64}
                        unoptimized
                        className="size-16 shrink-0 rounded-field object-cover"
                      />
                    ) : (
                      <span className="grid size-16 shrink-0 place-items-center rounded-field bg-base-content/12 text-lg font-semibold">
                        {initials(group.name) || <UsersRound className="size-6" aria-hidden="true" />}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-lg leading-6 font-semibold">{group.name}</span>
                      {group.related_brand && (
                        <span className="mt-2 inline-flex rounded-selector border border-base-300 px-2 py-1 text-xs text-base-content/70">
                          {group.related_brand}
                        </span>
                      )}
                    </span>
                  </Link>
                  {membership ? (
                    isCreator ? (
                      <span className="badge badge-outline shrink-0">Creator</span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actionGroupId !== null}
                        isLoading={actionGroupId === group.id}
                        onClick={() => requestLeave(group)}
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        Leave
                      </Button>
                    )
                  ) : (
                    <Button
                      size="sm"
                      disabled={actionGroupId !== null}
                      isLoading={actionGroupId === group.id}
                      onClick={() => void joinGroup(group)}
                    >
                      Join
                    </Button>
                  )}
                </div>
                {group.description && (
                  <Link
                    href={`/groups/${encodeURIComponent(group.id)}`}
                    className="flex flex-1 flex-col gap-3"
                  >
                    <p className="line-clamp-3 text-sm leading-6 text-base-content/70">
                      {group.description}
                    </p>
                  </Link>
                )}
                {group.creator && (
                  <p className="mt-auto text-xs text-base-content/60">
                    Created by{" "}
                    <UserProfileLink
                      userId={group.creator.id}
                      className="font-semibold hover:underline"
                    >
                      {group.creator.name}
                    </UserProfileLink>
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={leaveTarget !== null}
        title="Leave this group?"
        message={
          leaveTarget
            ? `You will no longer see updates from ${leaveTarget.group.name} in your communities.`
            : ""
        }
        confirmLabel="Leave group"
        icon={<LogOut className="size-6" aria-hidden="true" />}
        isLoading={isLeaving}
        onConfirm={leaveGroup}
        onCancel={() => {
          if (!isLeaving) setLeaveTarget(null);
        }}
      />
    </div>
  );
}
