"use client";

import Link from "next/link";
import { Bookmark, Users } from "lucide-react";
import { Card } from "@/components/Card";
import { useSuggestedGroups } from "../hooks/useSuggestedGroups";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

const SMALL_BUTTON = "flex h-9 shrink-0 items-center rounded-sm px-3 text-sm font-semibold tracking-[0.14px]";

export function FeedSidebar() {
  const groups = useSuggestedGroups();

  return (
    <aside className="flex flex-col gap-6">
      <Card className="p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-base-content/18 p-3">
            <Bookmark className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-xl leading-7 font-semibold">Saved</h2>
            <p className="text-sm text-base-content/70">Posts you want to revisit</p>
          </div>
          {/* Publicaciones guardadas y grupos todavía no tienen página: llevan a la 404 */}
          <Link href="/saved" prefetch={false} className={`${SMALL_BUTTON} hover:bg-base-content/10`}>
            Open
          </Link>
        </div>
      </Card>

      {groups.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Users className="size-5" aria-hidden="true" />
            <h2 className="text-2xl leading-[30px] font-semibold">Suggested groups</h2>
          </div>

          {groups.map((group) => (
            <Card key={group.id} className="p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-field bg-base-content/18 font-display text-[13px] font-medium tracking-[0.52px]">
                  {getInitials(group.name)}
                </span>
                <h3 className="min-w-0 flex-1 font-sans text-sm leading-5 font-semibold">{group.name}</h3>
                <Link href="/groups" prefetch={false} className={`${SMALL_BUTTON} border border-base-300 bg-base-content/4 hover:bg-base-content/10`}>
                  Join
                </Link>
              </div>
              {group.description && (
                <p className="pt-4 text-sm text-base-content/70">{group.description}</p>
              )}
            </Card>
          ))}
        </section>
      )}
    </aside>
  );
}
