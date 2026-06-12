import "server-only";

import { auth } from "@/auth";
import { getInternalApiUrl, internalApiHeaders } from "@/lib/internal-api";
import type { BackendUser } from "@/types/auth";

/** Fetch the logged-in user's backend record (role, status, plan, limits). */
export async function getCurrentBackendUser(): Promise<BackendUser | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return null;

  try {
    const res = await fetch(`${getInternalApiUrl()}/api/users/me`, {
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

export function isAdminUser(user: BackendUser | null | undefined): boolean {
  return user?.role === "admin" && user?.status === "active";
}
