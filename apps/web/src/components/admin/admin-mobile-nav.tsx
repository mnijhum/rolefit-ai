"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Menu, ShieldCheck } from "lucide-react";
import type { Session } from "next-auth";

import { AdminSidebarNav } from "@/components/admin/sidebar-nav";
import { UserMenu } from "@/components/auth/user-menu";
import { RoleFitLogo } from "@/components/brand/rolefit-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AdminMobileNav({
  session,
  role,
}: {
  session: Session;
  role: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur-md md:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Open admin navigation menu"
            >
              <Menu className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent
            showCloseButton
            className="fixed top-0 left-0 flex h-full w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-0 rounded-none rounded-r-2xl border-r p-0 sm:max-w-xs"
          >
            <DialogTitle className="sr-only">Admin navigation</DialogTitle>
            <div className="flex h-full flex-col overflow-y-auto px-4 py-6">
              <div className="space-y-3 px-2">
                <RoleFitLogo size="sm" href="/dashboard" />
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5"
                  onClick={() => setOpen(false)}
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <ShieldCheck className="size-4" />
                  </span>
                  <span className="text-[15px] font-semibold tracking-tight">
                    Admin portal
                  </span>
                  <Badge
                    variant="secondary"
                    className="rounded-full text-xs capitalize"
                  >
                    {role}
                  </Badge>
                </Link>
              </div>
              <div className="mt-8 flex-1">
                <AdminSidebarNav onNavigate={() => setOpen(false)} />
              </div>
              <div className="space-y-3">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    <ArrowLeft data-icon="inline-start" />
                    Back to app
                  </Link>
                </Button>
                <UserMenu session={session} />
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <RoleFitLogo size="xs" href="/dashboard" />
      </div>
      <Button variant="outline" size="sm" asChild>
        <Link href="/dashboard">Back</Link>
      </Button>
    </header>
  );
}
