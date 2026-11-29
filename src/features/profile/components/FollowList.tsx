"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { Avatar, EmptyState, ErrorState, LoadingState } from "@/components";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { profileService } from "../services/profile.service";
import type { Follow, Profile } from "../types";
import FollowButton from "./FollowButton";

const PAGE_SIZE = 8;

type ListTab = "followers" | "following";

type LoadedData = {
  profile: Profile;
  followers: Follow[];
  following: Follow[];
  /** Who I follow: user id -> follow id, to paint each row's button */
  myFollowing: Map<string, string>;
};

// Figma 26 · Followers / Following. The tab lives in the URL (?tab=following), so it uses useSearchParams
export default function FollowList({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: ListTab = searchParams.get("tab") === "following" ? "following" : "followers";

  const me = useSessionStore(selectUser);
  const myId = me?.id ?? null;

  const [data, setData] = useState<LoadedData | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const load = useCallback(async () => {
    setError("");
    setData(null);
    try {
      const isMine = myId === userId;
      const [profile, followers, following, mine] = await Promise.all([
        isMine ? profileService.getMe() : profileService.getUser(userId),
        profileService.getFollowers(userId),
        profileService.getFollowing(userId),
        myId && !isMine ? profileService.getFollowing(myId) : Promise.resolve(null),
      ]);
      const myFollows = mine ?? (isMine ? following : []);
      setData({
        profile,
        followers,
        following,
        myFollowing: new Map(myFollows.map((follow) => [follow.followed_user_id, follow.id])),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this list.");
    }
  }, [userId, myId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  function selectTab(next: ListTab) {
    setQuery("");
    setVisible(PAGE_SIZE);
    router.replace(next === "following" ? `${pathname}?tab=following` : pathname, { scroll: false });
  }

  // Each row shows the other person: the follower in "Followers", the followed one in "Following"
  const people = useMemo(() => {
    if (!data) return [];
    const rows = tab === "followers" ? data.followers.map((f) => f.follower_user) : data.following.map((f) => f.followed_user);
    const term = query.trim().toLowerCase();
    return term ? rows.filter((person) => `${person.name} ${person.username}`.toLowerCase().includes(term)) : rows;
  }, [data, tab, query]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Loading…" />;

  const { profile } = data;
  const backHref = myId === userId ? "/profile" : `/users/${userId}`;
  const tabs: { id: ListTab; label: string; count: number }[] = [
    { id: "followers", label: "Followers", count: data.followers.length },
    { id: "following", label: "Following", count: data.following.length },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[890px] flex-col gap-6">
      <Link href={backHref} className="flex w-fit items-center gap-2 text-sm font-medium hover:underline">
        <ArrowLeft aria-hidden size={14} /> Back to profile
      </Link>

      <header className="flex items-center gap-4">
        <Avatar name={profile.name} src={profile.picture} size="lg" />
        <div>
          <h1 className="font-display text-3xl font-bold uppercase italic lg:text-5xl">{profile.name}</h1>
          <p className="text-sm text-base-content/60">@{profile.username}</p>
        </div>
      </header>

      <div role="tablist" className="flex gap-8 border-b border-white/10">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => selectTab(item.id)}
            className={`flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm ${
              tab === item.id ? "border-primary" : "border-transparent text-base-content/70 hover:text-base-content"
            }`}
          >
            {item.label}
            <span className="rounded bg-base-300 px-1.5 text-[11px]">{item.count}</span>
          </button>
        ))}
      </div>

      <label className="flex h-12 items-center gap-3 rounded-field border border-base-300 bg-base-200 px-4 focus-within:border-primary">
        <Search aria-hidden size={18} className="text-base-content/60" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisible(PAGE_SIZE);
          }}
          placeholder={`Search ${tab}`}
          aria-label={`Search ${tab}`}
          className="grow bg-transparent text-sm outline-none placeholder:text-base-content/50"
        />
      </label>

      {people.length === 0 ? (
        <EmptyState
          title={query ? "No matches" : tab === "followers" ? "No followers yet" : "Not following anyone yet"}
          description={
            query
              ? "Try another name or username."
              : tab === "followers"
                ? "When riders follow this profile, they show up here."
                : "People this rider follows show up here."
          }
        />
      ) : (
        <>
          <ul className="overflow-hidden rounded-box border border-white/8 bg-base-200">
            {people.slice(0, visible).map((person) => (
              <li key={person.id} className="flex items-center gap-4 border-b border-white/8 p-4 last:border-b-0 lg:px-6">
                <Avatar name={person.name} src={person.picture} />
                <Link href={`/users/${person.id}`} className="flex min-w-0 flex-1 flex-col hover:underline">
                  <span className="truncate text-lg font-semibold">{person.name}</span>
                  <span className="truncate text-sm text-base-content/60">@{person.username}</span>
                  {person.bio && <span className="truncate text-xs text-base-content/60">{person.bio}</span>}
                </Link>
                {/* No button for myself; "Follow back" when they follow me and I don't follow them */}
                {myId && person.id !== myId && (
                  <FollowButton
                    key={`${tab}-${person.id}`}
                    userId={person.id}
                    initialFollowId={data.myFollowing.get(person.id) ?? null}
                    followBackLabel={tab === "followers" && userId === myId}
                    size="sm"
                  />
                )}
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center gap-2">
            {visible < people.length && (
              <button
                type="button"
                onClick={() => setVisible((count) => count + PAGE_SIZE)}
                className="btn rounded-field border-none bg-base-200 px-5 text-sm font-semibold shadow-none hover:bg-base-300"
              >
                Load more {tab}
              </button>
            )}
            <p className="text-xs text-base-content/60">
              Showing {Math.min(visible, people.length)} of {people.length}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
