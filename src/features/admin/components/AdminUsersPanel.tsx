"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleCheck, Search, X } from "lucide-react";
import { Avatar, EmptyState, ErrorState, LoadingState, UserProfileLink } from "@/components";
import { selectUser, useSessionStore } from "@/shared/store/session.store";
import { useToastStore } from "@/shared/store/toast.store";
import { adminUsersService } from "../services/admin-users.service";
import type { AccountStatus, AdminUser, UserAction } from "../types";
import { RoleBadge, StatusBadge } from "./AdminBadges";
import NumberedPagination from "./NumberedPagination";
import UserActionModal from "./UserActionModal";
import UserActionsMenu from "./UserActionsMenu";

const PAGE_SIZE = 6;
const SEARCH_DELAY_MS = 350;

const dateFormat = new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "short", year: "numeric" });

// Result banner texts (Figma "Users · Result")
const RESULT_TEXT: Record<UserAction, (handle: string) => string> = {
  suspend: (handle) => `${handle} has been suspended.`,
  reactivate: (handle) => `${handle} has been reactivated.`,
  role: (handle) => `${handle}'s role has been updated.`,
  delete: (handle) => `${handle}'s account has been deleted.`,
};

// Figma "Administración de usuarios": search, filters, table (desktop) / cards (mobile), menu and modals
export default function AdminUsersPanel() {
  const me = useSessionStore(selectUser);
  const showToast = useToastStore((state) => state.show);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<AccountStatus | "">("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState("");

  const [pending, setPending] = useState<{ action: UserAction; user: AdminUser } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // Waits until the admin stops typing before asking the backend
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      setUsers(await adminUsersService.list(debouncedSearch, status));
      setLoadState("ready");
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load the users.");
      setLoadState("error");
    }
  }, [debouncedSearch, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // The backend filters by text and status; the role filter runs here
  const filtered = useMemo(
    () => (role ? users.filter((user) => (user.role?.role_name ?? "user") === role) : users),
    [users, role],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageUsers = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function runAction(action: UserAction, user: AdminUser, newRole?: string) {
    setIsRunning(true);
    try {
      if (action === "suspend") await adminUsersService.suspend(user.id);
      if (action === "reactivate") await adminUsersService.reactivate(user.id);
      if (action === "role" && newRole) await adminUsersService.changeRole(user.id, newRole);
      if (action === "delete") await adminUsersService.remove(user.id);

      // Update the row without asking for the whole list again
      setUsers((current) =>
        action === "delete"
          ? current.filter((row) => row.id !== user.id)
          : current.map((row) => {
              if (row.id !== user.id) return row;
              if (action === "suspend") return { ...row, status: "suspended" };
              if (action === "reactivate") return { ...row, status: "active" };
              return { ...row, role: { id: row.role?.id ?? "", role_name: newRole ?? "user" } };
            }),
      );
      setResult(RESULT_TEXT[action](`@${user.username}`));
      setPending(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not complete the action.", "error");
    } finally {
      setIsRunning(false);
    }
  }

  function openAction(action: UserAction, user: AdminUser) {
    setResult(null);
    setPending({ action, user });
  }

  const selectClass =
    "select h-13 w-full rounded-field border-base-300 bg-base-200 text-base focus:border-primary focus:outline-none";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <span className="h-1 w-14 bg-primary" />
        <h1 className="font-display text-4xl font-bold uppercase italic lg:text-6xl">User management</h1>
        <p className="text-base text-base-content/70">Manage access, roles and accounts in the community.</p>
      </header>

      <div className="flex flex-col gap-3">
        <label htmlFor="admin-user-search" className="text-[11px] font-semibold tracking-[0.14em] uppercase">
          Search users
        </label>
        <div className="flex h-13 items-center gap-3 rounded-field border border-base-300 bg-base-200 px-4 focus-within:border-primary">
          <Search aria-hidden size={18} className="text-base-content/60" />
          <input
            id="admin-user-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Name, username or email"
            className="grow bg-transparent outline-none placeholder:text-base-content/50"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as AccountStatus | "");
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">Status: all</option>
            <option value="active">Status: active</option>
            <option value="suspended">Status: suspended</option>
            <option value="closed">Status: closed</option>
          </select>
          <select
            aria-label="Filter by role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">Role: all</option>
            <option value="user">Role: user</option>
            <option value="admin">Role: admin</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">
          {filtered.length} {filtered.length === 1 ? "user" : "users"}
        </span>
        <span className="text-xs text-base-content/60">Newest first</span>
      </div>

      {result && (
        <div role="status" className="flex w-full max-w-lg items-center gap-3 rounded-box border border-white/10 bg-base-200 p-3 shadow-lg">
          <CircleCheck aria-hidden size={22} className="shrink-0 rounded-md bg-success p-0.5 text-success-content" />
          <span className="flex-1 text-sm">{result}</span>
          <button type="button" aria-label="Close message" onClick={() => setResult(null)} className="cursor-pointer p-1 hover:opacity-70">
            <X aria-hidden size={16} />
          </button>
        </div>
      )}

      {loadState === "loading" && <LoadingState label="Loading users…" />}
      {loadState === "error" && <ErrorState message={loadError} onRetry={load} />}
      {loadState === "ready" && filtered.length === 0 && (
        <EmptyState title="No results" description="No users match your search or filters. Try different ones." />
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <>
          {/* Desktop: table */}
          <div className="hidden overflow-visible rounded-box border border-white/8 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-base-200 text-[11px] tracking-[0.14em] text-base-content/70 uppercase">
                <tr>
                  <th className="px-4 py-4 font-semibold">User</th>
                  <th className="px-4 py-4 font-semibold">Email</th>
                  <th className="px-4 py-4 font-semibold">Role</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Joined</th>
                  <th className="px-4 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageUsers.map((user) => {
                  const isSelf = user.id === me?.id;
                  return (
                    <tr key={user.id} className="border-t border-white/8">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} src={user.picture} />
                          <div className="flex flex-col">
                            <UserProfileLink
                              userId={user.id}
                              className="font-semibold hover:underline"
                            >
                              {user.name}
                              {isSelf && " (you)"}
                            </UserProfileLink>
                            <span className="text-xs text-base-content/60">@{user.username}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-base-content/80">{user.email}</td>
                      <td className="px-4 py-3">
                        <RoleBadge role={user.role?.role_name} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-base-content/70">{dateFormat.format(new Date(user.created_at))}</td>
                      <td className="px-4 py-3">
                        <UserActionsMenu user={user} isSelf={isSelf} onAction={openAction} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile: cards */}
          <ul className="flex flex-col gap-3 md:hidden">
            {pageUsers.map((user) => {
              const isSelf = user.id === me?.id;
              return (
                <li key={user.id} className="flex flex-col gap-3 rounded-box border border-white/8 bg-base-200 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} src={user.picture} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <UserProfileLink
                        userId={user.id}
                        className="truncate font-semibold hover:underline"
                      >
                        {user.name}
                        {isSelf && " (you)"}
                      </UserProfileLink>
                      <span className="truncate text-xs text-base-content/60">@{user.username}</span>
                    </div>
                    <UserActionsMenu user={user} isSelf={isSelf} onAction={openAction} />
                  </div>
                  <p className="truncate text-sm text-base-content/80">{user.email}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={user.role?.role_name} />
                    <StatusBadge status={user.status} />
                    <span className="ml-auto text-xs text-base-content/60">{dateFormat.format(new Date(user.created_at))}</span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-base-content/70">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
              users · {PAGE_SIZE} per page
            </p>
            <NumberedPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}

      <p className="text-xs text-base-content/60">Admins only. A user without the admin role sees the 403 page.</p>

      <UserActionModal
        key={pending ? `${pending.action}-${pending.user.id}` : "closed"}
        action={pending?.action ?? null}
        user={pending?.user ?? null}
        isLoading={isRunning}
        onConfirm={runAction}
        onCancel={() => !isRunning && setPending(null)}
      />
    </div>
  );
}
