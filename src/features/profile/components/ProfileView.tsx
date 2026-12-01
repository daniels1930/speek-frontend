"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Avatar, EmptyState } from "@/components";
import { useToastStore } from "@/shared/store/toast.store";
import type { Profile } from "../types";
import { AddVehicleTile, BuildRow, GroupRow, PostTile, SectionTitle, VehicleTile } from "./ProfileParts";

type Tab = "vehicles" | "builds" | "posts" | "groups";

type ProfileViewProps = {
  profile: Profile;
  /** My own profile (Edit profile, Add vehicle) or someone else's (Follow) */
  isOwner: boolean;
  /** Follow button for visitors; it updates the followers count through onFollowChange */
  followButton?: ReactNode;
  /** Followers count can change with the follow button */
  followersCount: number;
};

function formatCount(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(value);
}

// "332 hp" -> 332
function horsepower(potence: string | null) {
  const match = potence?.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

// Figma 23 · My profile and 24 · User profile: same layout, different actions
export default function ProfileView({ profile, isOwner, followButton, followersCount }: ProfileViewProps) {
  const showToast = useToastStore((state) => state.show);
  const [tab, setTab] = useState<Tab>("vehicles");

  const joined = new Date(profile.created_at).getFullYear();
  const modsLogged = profile.builds.reduce((total, build) => total + build.modifications.length, 0);
  const totalHp = profile.vehicles.reduce((total, vehicle) => total + horsepower(vehicle.potence), 0);
  const followersHref = `/users/${profile.id}/followers`;

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "vehicles", label: "Vehicles", count: profile.vehicles.length },
    { id: "builds", label: "Builds", count: profile.builds.length },
    { id: "posts", label: "Posts", count: profile.posts.length },
    { id: "groups", label: "Groups", count: profile.groups.length },
  ];

  async function shareProfile() {
    const url = `${window.location.origin}/users/${profile.id}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Profile link copied", "success");
    } catch {
      showToast("Could not copy the link", "error");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Header card: cover photo, avatar, name, bio, stats and actions */}
      <section className="overflow-hidden rounded-box border border-white/8 bg-base-200">
        <div className="relative h-36 lg:h-44">
          <Image src="/images/login-bg.jpg" alt="" fill priority sizes="100vw" className="object-cover object-right" />
          <span aria-hidden className="absolute inset-0 bg-linear-to-r from-black via-black/70 to-transparent" />
        </div>

        <div className="flex flex-col gap-6 p-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-4">
            <div className="-mt-12 shrink-0 rounded-full ring-4 ring-base-200 lg:-mt-16">
              <Avatar name={profile.name} src={profile.picture} size="xl" />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="font-display text-2xl font-semibold uppercase lg:text-3xl">{profile.name}</h1>
              <p className="text-xs text-base-content/60">
                {[`@${profile.username}`, `Joined ${joined}`, profile.email].filter(Boolean).join(" · ")}
              </p>
              {profile.bio && <p className="text-sm text-base-content/80">{profile.bio}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <dl className="flex gap-6 text-center">
              <div className="flex flex-col-reverse">
                <dt className="text-[11px] text-base-content/60">Vehicles</dt>
                <dd className="font-semibold">{profile.vehicles.length}</dd>
              </div>
              <Link href={followersHref} className="flex flex-col-reverse hover:underline">
                <dt className="text-[11px] text-base-content/60">Followers</dt>
                <dd className="font-semibold">{formatCount(followersCount)}</dd>
              </Link>
              <Link href={`${followersHref}?tab=following`} className="flex flex-col-reverse hover:underline">
                <dt className="text-[11px] text-base-content/60">Following</dt>
                <dd className="font-semibold">{formatCount(profile.following_count)}</dd>
              </Link>
            </dl>

            <div className="flex items-center gap-2">
              {isOwner ? (
                <>
                  <Link href="/profile/edit" className="flex h-11 items-center rounded-field bg-base-300 px-4 text-sm font-semibold hover:bg-base-300/70">
                    Edit profile
                  </Link>
                  <button type="button" onClick={shareProfile} className="flex h-11 cursor-pointer items-center rounded-field px-4 text-sm font-semibold hover:bg-base-300">
                    Share profile
                  </button>
                </>
              ) : (
                followButton
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" aria-label="Profile sections" className="flex gap-6 overflow-x-auto border-t border-white/8 px-5 lg:px-8">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`flex cursor-pointer items-center gap-2 border-b-2 py-4 text-sm whitespace-nowrap ${
                tab === item.id ? "border-primary text-base-content" : "border-transparent text-base-content/60 hover:text-base-content"
              }`}
            >
              {item.label}
              <span className="rounded bg-base-300 px-1.5 text-[11px]">{item.count}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div role="tabpanel" className="flex min-w-0 flex-col gap-4">
          {tab === "vehicles" && (
            <>
              <SectionTitle title={isOwner ? "My garage" : "Garage"} count={`${profile.vehicles.length} vehicles`} href={isOwner ? "/garage" : undefined} />
              {profile.vehicles.length === 0 && !isOwner ? (
                <EmptyState title="No vehicles to show" description="This rider has no public vehicles yet." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {profile.vehicles.map((vehicle, index) => (
                    <VehicleTile key={vehicle.id} vehicle={vehicle} index={index} big={index === 0} />
                  ))}
                  {isOwner && <AddVehicleTile />}
                </div>
              )}
            </>
          )}

          {tab === "builds" && (
            <>
              <SectionTitle title={isOwner ? "My builds" : "Builds"} count={`${profile.builds.length} setups`} />
              {profile.builds.length === 0 ? (
                <EmptyState
                  title="No builds yet"
                  description={isOwner ? "Log your first mod and your build shows up here." : "This rider has not logged mods yet."}
                />
              ) : (
                profile.builds.map((build) => (
                  <BuildRow key={build.car_id} build={build} vehicle={profile.vehicles.find((vehicle) => vehicle.id === build.car_id)} />
                ))
              )}
            </>
          )}

          {tab === "posts" && (
            <>
              <SectionTitle title="Latest posts" count={`${profile.posts.length} posts`} />
              {profile.posts.length === 0 ? (
                <EmptyState
                  title="No posts yet"
                  description={isOwner ? "Share your first post with the community." : "This rider has not posted yet."}
                  action={
                    isOwner ? (
                      <Link href="/posts/new" className="btn btn-sm rounded-field border-none bg-base-content text-base-100">
                        New post
                      </Link>
                    ) : undefined
                  }
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {profile.posts.map((post) => (
                    <PostTile
                      key={post.id}
                      post={post}
                      authorId={profile.id}
                      authorName={profile.name}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "groups" && (
            <>
              <SectionTitle title={isOwner ? "My groups" : "Groups"} count={String(profile.groups.length)} href="/groups" />
              {profile.groups.length === 0 ? (
                <EmptyState title="No groups yet" description="Groups this rider joins show up here." />
              ) : (
                <ul className="flex flex-col gap-4 rounded-box border border-white/8 bg-base-200 p-5">
                  {profile.groups.map((group) => (
                    <GroupRow key={group.id} group={group} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Sidebar: garage stats and groups, as in the Figma */}
        <aside className="flex flex-col gap-4">
          <section className="glow rounded-box border border-white/8 bg-base-200 p-5">
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase">
              <span className="size-1.5 rounded-full bg-primary" /> Garage stats
            </p>
            <dl className="grid grid-cols-2 gap-6">
              {[
                { label: "Total HP", value: totalHp },
                { label: "Mods logged", value: modsLogged },
                { label: "Vehicles", value: profile.vehicles.length },
                { label: "Builds", value: profile.builds.length },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-[11px] tracking-[0.12em] text-base-content/60 uppercase">{stat.label}</dt>
                  <dd className="font-display text-4xl font-bold italic">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {tab !== "groups" && profile.groups.length > 0 && (
            <section className="rounded-box border border-white/8 bg-base-200 p-5">
              <SectionTitle title={isOwner ? "My groups" : "Groups"} count={String(profile.groups.length)} href="/groups" />
              <ul className="flex flex-col gap-4">
                {profile.groups.slice(0, 4).map((group) => (
                  <GroupRow key={group.id} group={group} />
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
