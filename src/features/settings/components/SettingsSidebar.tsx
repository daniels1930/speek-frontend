"use client";

import { LogOutIcon } from "@/components/icons";
import type { SettingsSectionId } from "../types";

interface SettingsSidebarProps {
  activeSection: SettingsSectionId;
  onSelectSection: (section: SettingsSectionId) => void;
  onLogout: () => void;
  isLoggingOut: boolean;
  onDeleteAccount: () => void;
}

type NavLinkItem = {
  id: SettingsSectionId;
  label: string;
};

const NAV_ITEMS: NavLinkItem[] = [
  { id: "account", label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy" },
];

export default function SettingsSidebar({
  activeSection,
  onSelectSection,
  onLogout,
  isLoggingOut,
  onDeleteAccount,
}: SettingsSidebarProps) {
  function handleSectionClick(section: SettingsSectionId) {
    onSelectSection(section);
    if (typeof document !== "undefined") {
      const el = document.getElementById(section);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-row gap-1 overflow-x-auto rounded-box border border-white/10 bg-base-200/90 p-2 lg:sticky lg:top-24 lg:flex-col lg:overflow-x-visible"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isActive ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick(item.id);
            }}
            className={`flex h-10 shrink-0 items-center rounded-field px-3.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary/15 text-primary font-semibold"
                : "text-base-content/75 hover:bg-base-content/8 hover:text-base-content"
            }`}
          >
            {item.label}
          </a>
        );
      })}

      <div className="my-1 hidden border-t border-white/10 lg:block" />

      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        className="flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-field px-3.5 text-left text-sm font-medium text-base-content/75 transition-colors hover:bg-base-content/8 hover:text-base-content disabled:cursor-wait disabled:opacity-60"
      >
        {isLoggingOut ? (
          <span className="loading loading-spinner loading-xs" />
        ) : (
          <LogOutIcon size={16} />
        )}
        Log out
      </button>

      <a
        href="#danger"
        aria-current={activeSection === "danger" ? "true" : undefined}
        onClick={(e) => {
          e.preventDefault();
          handleSectionClick("danger");
          onDeleteAccount();
        }}
        className={`flex h-10 shrink-0 items-center rounded-field px-3.5 text-sm font-medium transition-colors ${
          activeSection === "danger"
            ? "bg-error/15 text-error font-semibold"
            : "text-error hover:bg-error/10"
        }`}
      >
        Delete account
      </a>
    </nav>
  );
}
