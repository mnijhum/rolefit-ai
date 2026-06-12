"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import type { Session } from "next-auth";

import { Button } from "@/components/ui/button";

export function UserMenu({ session }: { session: Session }) {
  const name = session.user?.name ?? "User";
  const email = session.user?.email ?? "";
  const image = session.user?.image;

  return (
    <div className="rounded-xl border bg-muted/40 p-3">
      <div className="flex items-center gap-3">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            className="size-9 shrink-0 rounded-full border object-cover"
          />
        ) : (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="mt-3 w-full"
        onClick={() => signOut({ callbackUrl: "/login" })}
      >
        <LogOut data-icon="inline-start" />
        Sign out
      </Button>
    </div>
  );
}
