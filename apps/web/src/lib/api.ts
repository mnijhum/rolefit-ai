import type {
  PdfDownloadResponse,
  ResumeJson,
  ResumeUploadResponse,
  ResumeVersion,
  ResumeVersionListItem,
  TailorGenerateRequest,
  TailorGenerateResponse,
} from "@/types/resume";
import type {
  AdminUserList,
  AdminUserListParams,
  AuditLogList,
  UsageSummary,
  UserLimitsPayload,
} from "@/types/usage";

export type {
  AdminUser,
  AdminUserList,
  AdminUserListParams,
  AuditLogEntry,
  AuditLogList,
  UsageSummary,
  UserLimitsPayload,
  UserUsage,
} from "@/types/usage";

/** Browser API calls go through the Next.js BFF proxy — never directly to FastAPI. */
const PROXY_BASE = "/api/backend";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseErrorResponse(res: Response): Promise<string> {
  let detail = `Request failed with status ${res.status}`;
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") detail = data.detail;
  } catch {
    // keep generic message
  }
  if (
    detail.includes("Internal API secret") ||
    detail.includes("API secret is not configured")
  ) {
    return "The app could not reach the backend securely. Check INTERNAL_API_SECRET and API_SECRET match.";
  }
  return detail;
}

/** Fetch via /api/backend — session is verified server-side by the proxy. */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${PROXY_BASE}${path}`, {
      ...init,
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError(
      "Could not reach the backend. Make sure the API is running.",
      0,
    );
  }
  if (!res.ok) {
    const detail = await parseErrorResponse(res);
    if (res.status === 401 && typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export function uploadResume(file: File): Promise<ResumeUploadResponse> {
  const form = new FormData();
  form.append("file", file);
  return apiFetch("/api/resumes/upload", {
    method: "POST",
    body: form,
  });
}

export function generateTailoredResume(
  input: TailorGenerateRequest,
): Promise<TailorGenerateResponse> {
  return apiFetch("/api/tailor/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export function getResumeVersion(versionId: string): Promise<ResumeVersion> {
  return apiFetch(`/api/resume-versions/${versionId}`);
}

export function updateResumeVersion(
  versionId: string,
  resume_json: ResumeJson,
): Promise<ResumeVersion> {
  return apiFetch(`/api/resume-versions/${versionId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume_json }),
  });
}

export function listResumeVersions(): Promise<ResumeVersionListItem[]> {
  return apiFetch("/api/resume-versions");
}

export function getResumePdfUrl(
  versionId: string,
): Promise<PdfDownloadResponse> {
  return apiFetch(`/api/resume-versions/${versionId}/pdf-url`);
}

export function exportResumePdf(
  versionId: string,
): Promise<PdfDownloadResponse> {
  return apiFetch(`/api/resume-versions/${versionId}/export-pdf`, {
    method: "POST",
  });
}

export type AdminFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "forbidden" | "unavailable" };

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

async function adminFetch<T>(path: string): Promise<AdminFetchResult<T>> {
  try {
    const res = await fetch(`${PROXY_BASE}${path}`, {
      cache: "no-store",
      credentials: "same-origin",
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
  return adminFetch(`/api/admin/users${query}`);
}

/** @deprecated Use getAdminUsers */
export const fetchAdminUsers = getAdminUsers;

export async function getAdminUsage(): Promise<AdminFetchResult<UsageSummary>> {
  return adminFetch("/api/admin/usage");
}

/** @deprecated Use getAdminUsage */
export const fetchUsageSummary = getAdminUsage;

export async function getAdminAuditLogs(
  params: { page?: number; page_size?: number } = {},
): Promise<AdminFetchResult<AuditLogList>> {
  const query = buildQuery({
    page: params.page ?? 1,
    page_size: params.page_size ?? 10,
  });
  return adminFetch(`/api/admin/audit-logs${query}`);
}

async function parseAdminMutationError(
  res: Response,
  fallback: string,
): Promise<ApiError> {
  const detail = await parseErrorResponse(res);
  if (res.status === 403) {
    return new ApiError(
      detail.includes("permission")
        ? detail
        : "You do not have permission to perform this action",
      403,
    );
  }
  return new ApiError(detail || fallback, res.status);
}

export async function updateAdminUserLimits(
  userId: string,
  payload: UserLimitsPayload,
): Promise<void> {
  const res = await fetch(`${PROXY_BASE}/api/admin/users/${userId}/limits`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw await parseAdminMutationError(res, "Could not save limits");
}

/** @deprecated Use updateAdminUserLimits */
export const patchAdminUserLimits = updateAdminUserLimits;

export async function updateAdminUserStatus(
  userId: string,
  status: "active" | "suspended",
): Promise<void> {
  const res = await fetch(`${PROXY_BASE}/api/admin/users/${userId}/status`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw await parseAdminMutationError(res, "Could not update status");
  }
}

/** @deprecated Use updateAdminUserStatus */
export const patchAdminUserStatus = updateAdminUserStatus;

export async function updateAdminUserRole(
  userId: string,
  role: "user" | "admin",
): Promise<void> {
  const res = await fetch(`${PROXY_BASE}/api/admin/users/${userId}/role`, {
    method: "PATCH",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw await parseAdminMutationError(res, "Could not update role");
}
