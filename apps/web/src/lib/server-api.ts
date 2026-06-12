import "server-only";

import { auth } from "@/auth";
import { getInternalApiUrl, internalApiHeaders } from "@/lib/internal-api";
import type {
  ResumeVersionListItem,
} from "@/types/resume";
import type {
  AdminUserList,
  AdminUserListParams,
  AuditLogList,
  UsageSummary,
  UserUsage,
} from "@/types/usage";

import type { AdminFetchResult } from "@/lib/api";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

async function sessionEmail(): Promise<string | null> {
  const session = await auth();
  return session?.user?.email ?? null;
}

async function serverAdminFetch<T>(path: string): Promise<AdminFetchResult<T>> {
  const email = await sessionEmail();
  if (!email) return { ok: false, reason: "forbidden" };

  try {
    const res = await fetch(`${getInternalApiUrl()}${path}`, {
      cache: "no-store",
      headers: internalApiHeaders(email),
    });
    if (res.status === 401 || res.status === 403) {
      return { ok: false, reason: "forbidden" };
    }
    if (!res.ok) return { ok: false, reason: "unavailable" };
    return { ok: true, data: await res.json() };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

/** Server-side variant: returns null instead of throwing when unavailable. */
export async function fetchResumeVersions(): Promise<ResumeVersionListItem[] | null> {
  const email = await sessionEmail();
  if (!email) return null;

  try {
    const res = await fetch(`${getInternalApiUrl()}/api/resume-versions`, {
      cache: "no-store",
      headers: internalApiHeaders(email),
    });
    if (res.status === 401) return null;
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getMyUsage(): Promise<UserUsage | null> {
  const email = await sessionEmail();
  if (!email) return null;

  try {
    const res = await fetch(`${getInternalApiUrl()}/api/usage/me`, {
      cache: "no-store",
      headers: internalApiHeaders(email),
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getAdminUsers(
  params: AdminUserListParams = {},
): Promise<AdminFetchResult<AdminUserList>> {
  const query = buildQuery({
    search: params.search,
    status: params.status,
    role: params.role,
    page: params.page ?? 1,
    page_size: params.page_size ?? 20,
  });
  return serverAdminFetch(`/api/admin/users${query}`);
}

export async function getAdminUsage(): Promise<AdminFetchResult<UsageSummary>> {
  return serverAdminFetch("/api/admin/usage");
}

export async function getAdminAuditLogs(
  params: { page?: number; page_size?: number } = {},
): Promise<AdminFetchResult<AuditLogList>> {
  const query = buildQuery({
    page: params.page ?? 1,
    page_size: params.page_size ?? 10,
  });
  return serverAdminFetch(`/api/admin/audit-logs${query}`);
}
