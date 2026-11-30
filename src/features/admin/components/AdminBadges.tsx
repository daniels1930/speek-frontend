import type { AccountStatus } from "../types";

// Figma "Badges de estado y rol": outlined uppercase labels

const BASE = "inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold tracking-[0.12em] uppercase";

const ROLES: Record<string, { label: string; className: string }> = {
  admin: { label: "Admin", className: "border-primary text-primary" },
  user: { label: "User", className: "border-base-content/60 text-base-content" },
};

const STATUSES: Record<AccountStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "border-success text-success" },
  suspended: { label: "Suspended", className: "border-warning text-warning" },
  closed: { label: "Closed", className: "border-base-content/30 text-base-content/50" },
};

export function RoleBadge({ role }: { role: string | null | undefined }) {
  const item = ROLES[role ?? "user"] ?? { label: role ?? "—", className: "border-info text-info" };
  return <span className={`${BASE} ${item.className}`}>{item.label}</span>;
}

export function StatusBadge({ status }: { status: AccountStatus }) {
  const item = STATUSES[status];
  return <span className={`${BASE} ${item.className}`}>{item.label}</span>;
}
