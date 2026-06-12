import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { SyncUserError, syncUserToBackend } from "@/lib/auth/sync-user";

/** Sync the logged-in Google user to FastAPI. Secrets stay on the server. */
export async function POST() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  try {
    const user = await syncUserToBackend(session);
    return NextResponse.json(user);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "User sync failed";
    const status = err instanceof SyncUserError ? err.status : 502;
    console.error("[api/user/sync]", status, message);
    return NextResponse.json({ detail: message }, { status });
  }
}
