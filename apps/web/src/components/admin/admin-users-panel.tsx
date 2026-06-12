"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreHorizontal,
  Search,
  Shield,
  ShieldOff,
  SlidersHorizontal,
  UserCog,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ApiError,
  getAdminUsers,
  updateAdminUserLimits,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "@/lib/api";
import type { AdminUser } from "@/types/usage";

const limitFields = [
  { key: "daily_tailor_limit", label: "Daily tailorings" },
  { key: "daily_pdf_limit", label: "Daily PDF exports" },
  { key: "monthly_tailor_limit", label: "Monthly tailorings" },
  { key: "monthly_pdf_limit", label: "Monthly PDF exports" },
] as const;

type LimitKey = (typeof limitFields)[number]["key"];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function UserAvatar({ user }: { user: AdminUser }) {
  if (user.image_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image_url}
        alt=""
        className="size-9 shrink-0 rounded-full border object-cover"
      />
    );
  }
  const initial = (user.name ?? user.email).charAt(0).toUpperCase();
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
      {initial}
    </span>
  );
}

function LimitsDialog({
  user,
  onClose,
  onSaved,
}: {
  user: AdminUser;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [values, setValues] = useState<Record<LimitKey, string>>({
    daily_tailor_limit: user.daily_tailor_limit?.toString() ?? "",
    daily_pdf_limit: user.daily_pdf_limit?.toString() ?? "",
    monthly_tailor_limit: user.monthly_tailor_limit?.toString() ?? "",
    monthly_pdf_limit: user.monthly_pdf_limit?.toString() ?? "",
  });

  async function save() {
    setSaving(true);
    setError(null);
    setSuccess(false);
    const payload = Object.fromEntries(
      limitFields.map(({ key }) => [
        key,
        values[key].trim() === "" ? null : Number(values[key]),
      ]),
    );
    try {
      await updateAdminUserLimits(user.id, payload);
      setSuccess(true);
      onSaved();
      setTimeout(onClose, 600);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not save limits. Is the backend running?",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit limits</DialogTitle>
          <DialogDescription>
            Overrides for {user.email}. Leave empty to use plan defaults.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          {limitFields.map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type="number"
                min={0}
                placeholder="Plan default"
                value={values[key]}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {success && (
          <p className="text-sm text-emerald-600">Limits saved successfully.</p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? (
              <>
                <Loader2 data-icon="inline-start" className="animate-spin" />
                Saving…
              </>
            ) : (
              "Save limits"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminUsersPanel({
  currentAdminId,
}: {
  currentAdminId: string;
}) {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    return getAdminUsers({
      search: search || undefined,
      status: statusFilter || undefined,
      role: roleFilter || undefined,
      page,
      page_size: pageSize,
    });
  }, [search, statusFilter, roleFilter, page, pageSize]);

  const applyUsersResult = useCallback(
    (result: Awaited<ReturnType<typeof fetchUsers>>) => {
      if (!result.ok) {
        setError(
          result.reason === "forbidden"
            ? "You do not have permission to view users."
            : "Could not load users. Is the backend running?",
        );
        setUsers([]);
        setTotal(0);
      } else {
        setError(null);
        setUsers(result.data.items);
        setTotal(result.data.total);
      }
      setLoading(false);
    },
    [],
  );

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    const result = await fetchUsers();
    applyUsersResult(result);
  }, [fetchUsers, applyUsersResult]);

  useEffect(() => {
    let cancelled = false;
    void fetchUsers().then((result) => {
      if (!cancelled) applyUsersResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchUsers, applyUsersResult]);

  function applySearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function handleStatus(user: AdminUser, status: "active" | "suspended") {
    if (user.id === currentAdminId && status === "suspended") return;
    setBusyId(user.id);
    setActionError(null);
    try {
      await updateAdminUserStatus(user.id, status);
      await refreshUsers();
      router.refresh();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRole(user: AdminUser, role: "user" | "admin") {
    if (user.id === currentAdminId && role === "user") return;
    setBusyId(user.id);
    setActionError(null);
    try {
      await updateAdminUserRole(user.id, role);
      await refreshUsers();
      router.refresh();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <form
        onSubmit={applySearch}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email…"
            className="pl-9"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setLoading(true);
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <select
          value={roleFilter}
          onChange={(e) => {
            setLoading(true);
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 rounded-lg border bg-background px-3 text-sm"
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {actionError && (
        <p className="text-sm text-destructive">{actionError}</p>
      )}
      {error && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Today</TableHead>
              <TableHead className="text-right">Daily limits</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} className="py-16 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-16 text-center text-sm text-muted-foreground"
                >
                  No users match your filters.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isSelf = user.id === currentAdminId;
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {user.name ?? "—"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="rounded-full capitalize"
                      >
                        {user.plan}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={user.role === "admin" ? "default" : "outline"}
                        className="rounded-full capitalize"
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          user.status === "active"
                            ? "rounded-full border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "rounded-full border-amber-200 bg-amber-50 text-amber-700"
                        }
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums text-muted-foreground">
                      <div>{user.today_tailor_count} tailor</div>
                      <div>{user.today_pdf_download_count} PDF</div>
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums">
                      <div>
                        {user.daily_tailor_limit ?? (
                          <span className="text-muted-foreground">plan</span>
                        )}{" "}
                        tailor
                      </div>
                      <div>
                        {user.daily_pdf_limit ?? (
                          <span className="text-muted-foreground">plan</span>
                        )}{" "}
                        PDF
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(user.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon-sm"
                            disabled={busyId === user.id}
                            aria-label="User actions"
                          >
                            {busyId === user.id ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="size-4" />
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>
                            {user.email}
                            {isSelf ? " (you)" : ""}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setEditing(user)}
                          >
                            <SlidersHorizontal className="size-4" />
                            Edit limits
                          </DropdownMenuItem>
                          {user.status === "active" ? (
                            <DropdownMenuItem
                              disabled={isSelf}
                              onClick={() => handleStatus(user, "suspended")}
                            >
                              <ShieldOff className="size-4" />
                              Suspend
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => handleStatus(user, "active")}
                            >
                              <Shield className="size-4" />
                              Activate
                            </DropdownMenuItem>
                          )}
                          {user.role === "admin" ? (
                            <DropdownMenuItem
                              disabled={isSelf}
                              onClick={() => handleRole(user, "user")}
                            >
                              <UserCog className="size-4" />
                              Make user
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() => handleRole(user, "admin")}
                            >
                              <UserCog className="size-4" />
                              Make admin
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {total} user{total === 1 ? "" : "s"}
          {search ? ` matching “${search}”` : ""}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page <= 1 || loading}
            onClick={() => {
              setLoading(true);
              setPage((p) => p - 1);
            }}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            disabled={page >= totalPages || loading}
            onClick={() => {
              setLoading(true);
              setPage((p) => p + 1);
            }}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {editing && (
        <LimitsDialog
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            void refreshUsers();
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
