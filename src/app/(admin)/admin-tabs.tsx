"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Users", href: "/admin/users" },
  { label: "Posts", href: "/admin/posts" },
  { label: "Comments", href: "/admin/comments" },
];

// Pestañas del panel de administración; marca la activa según la URL
export default function AdminTabs() {
  const pathname = usePathname();

  return (
    <div role="tablist" className="tabs tabs-box mb-8 w-fit">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          role="tab"
          className={`tab ${pathname.startsWith(tab.href) ? "tab-active" : ""}`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
