import "server-only";

import type { Session } from "next-auth";

import { auth } from "@/auth";
import { getInternalApiUrl, internalApiHeaders } from "@/lib/internal-api";
import type { SyncUserResponse } from "@/types/auth";

export class SyncUserError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "SyncUserError";
  }
}

/** Upsert a NextAuth session user in FastAPI. Server-only — never call from client. */
export async function syncUserToBackend(
  session: Session,
): Promise<SyncUserResponse> {
  const email = session.user?.email;
  if (!email) {
    throw new SyncUserError("Session has no email", 400);
  }

  let res: Response;
  try {
    res = await fetch(`${getInternalApiUrl()}/api/auth/sync-user`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...internalApiHeaders(),
      },
      body: JSON.stringify({
        email,
        name: session.user?.name ?? null,
        image_url: session.user?.image ?? null,
        provider: "google",
      }),
      cache: "no-store",
    });
  } catch {
    throw new SyncUserError(
      "Could not reach the API. Check INTERNAL_API_URL is http://api:8000 in web.env.",
      502,
    );
  }

  if (!res.ok) {
    const raw = await res.text().catch(() => "");
    let detail = raw || `User sync failed (${res.status})`;
    try {
      const data = JSON.parse(raw) as { detail?: unknown };
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {
      // keep raw text
    }
    console.error("[sync-user] FastAPI sync failed:", res.status, detail);
    throw new SyncUserError(detail, res.status);
  }

  return res.json();
}

/** Convenience wrapper using the current server session. */
export async function syncCurrentUser(): Promise<SyncUserResponse | null> {
  const session = await auth();
  if (!session?.user?.email) return null;
  try {
    return await syncUserToBackend(session);
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("[sync-user]", err);
    }
    return null;
  }
}
