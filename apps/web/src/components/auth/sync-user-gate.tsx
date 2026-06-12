"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";

import type { SyncUserResponse } from "@/types/auth";

type SyncState = "syncing" | "done" | "error";

/**
 * Ensures the Google user exists in FastAPI before dashboard features run.
 * Calls the server-only /api/user/sync route, then refreshes server data.
 */
export function SyncUserGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const { data: session, status } = useSession();
  const email = session?.user?.email;
  const shouldSync = status === "authenticated" && !!email;

  const [syncState, setSyncState] = useState<SyncState>("syncing");
  const [syncedUser, setSyncedUser] = useState<SyncUserResponse | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!shouldSync) return;

    let cancelled = false;

    fetch("/api/user/sync", { method: "POST" })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(
            typeof data?.detail === "string"
              ? data.detail
              : `Sync failed (${res.status})`,
          );
        }
        return res.json() as Promise<SyncUserResponse>;
      })
      .then((user) => {
        if (cancelled) return;
        setSyncedUser(user);
        setSyncState("done");
        startTransition(() => {
          router.refresh();
        });
        if (process.env.NODE_ENV === "development") {
          console.info("[sync-user] synced:", email);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Could not sync user";
        setSyncError(message);
        setSyncState("error");
        if (process.env.NODE_ENV === "development") {
          console.error("[sync-user]", message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shouldSync, email, router]);

  const isLoading =
    status === "loading" ||
    syncState === "syncing" ||
    (syncState === "done" && isRefreshing);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <Loader2 className="size-5 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          {syncState === "syncing"
            ? "Setting up your account…"
            : "Loading your dashboard…"}
        </p>
      </div>
    );
  }

  if (syncState === "error" && syncError) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-medium">Could not sync your account</p>
        <p className="mt-1 text-amber-800">{syncError}</p>
        <p className="mt-2 text-xs text-amber-700">
          Check{" "}
          <code className="rounded bg-amber-100 px-1">docker compose logs api</code>{" "}
          on the server. Common fixes: run{" "}
          <code className="rounded bg-amber-100 px-1">
            docker compose exec api alembic upgrade head
          </code>
          , ensure <code className="rounded bg-amber-100 px-1">API_SECRET</code>{" "}
          and{" "}
          <code className="rounded bg-amber-100 px-1">
            INTERNAL_API_SECRET
          </code>{" "}
          match in <code className="rounded bg-amber-100 px-1">.env</code>, set{" "}
          <code className="rounded bg-amber-100 px-1">
            INTERNAL_API_URL=http://api:8000
          </code>
          , then{" "}
          <code className="rounded bg-amber-100 px-1">
            docker compose up -d
          </code>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      {process.env.NODE_ENV === "development" && email && (
        <p className="mb-4 text-center text-[11px] text-muted-foreground">
          Signed in as {email}
          {syncedUser ? ` · synced (${syncedUser.id.slice(0, 8)}…)` : null}
        </p>
      )}
      {children}
    </>
  );
}
