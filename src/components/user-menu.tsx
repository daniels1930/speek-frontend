"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PublicUser } from "@/shared/types/user";
import Avatar from "./avatar";
import { ChevronDownIcon, LogOutIcon } from "./icons";

export type UserMenuItem = {
  label: string;
  href: string;
  icon?: ReactNode;
};

interface UserMenuProps {
  /** Signed-in user shown in the trigger and the header */
  user: Pick<PublicUser, "name" | "username" | "picture">;
  /** Runs when "Log out" is pressed */
  onLogout: () => void;
  /** Disables "Log out" while the request runs */
  isLoggingOut?: boolean;
  /** Links between the header and "Log out" */
  items?: UserMenuItem[];
}

export default function UserMenu({ user, onLogout, isLoggingOut = false, items = [] }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;

    function handleClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative">
      {/* Figma trigger: avatar and chevron in a translucent pill */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Open user menu"
        className="flex cursor-pointer items-center gap-1 rounded-full border border-white/18 bg-base-content/24 p-1 pr-2 hover:bg-base-content/34"
      >
        <Avatar name={user.name} src={user.picture} size="sm" />
        <ChevronDownIcon size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 flex w-70 flex-col gap-1 rounded-box border border-white/10 bg-base-200 p-2 shadow-[0_8px_28px_rgb(0_0_0/0.5)]"
        >
          <div className="flex items-center gap-3 p-3">
            <Avatar name={user.name} src={user.picture} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold">{user.name}</span>
              <span className="truncate text-xs font-medium text-base-content/70">@{user.username}</span>
            </div>
          </div>

          <hr className="border-base-300" />

          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex h-11 items-center gap-3 rounded-sm px-3 text-sm hover:bg-base-content/10"
            >
              {item.icon}
              {item.label}
            </Link>
          ))}

          {items.length > 0 && <hr className="border-base-300" />}

          <button
            type="button"
            role="menuitem"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm text-error hover:bg-error/10 disabled:cursor-wait disabled:opacity-60"
          >
            {isLoggingOut ? <span className="loading loading-spinner loading-xs" /> : <LogOutIcon />}
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
