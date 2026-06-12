"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles } from "lucide-react";
import type { Session } from "next-auth";

import { UserMenu } from "@/components/auth/user-menu";
import { RoleFitLogo } from "@/components/brand/rolefit-logo";
import { PlanSummaryCard } from "@/components/dashboard/plan-summary-card";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DashboardMobileNav({
  session,
  isAdmin,
  planLabel,
  dailyTailorLimit,
}: {
  session: Session;
  isAdmin: boolean;
  planLabel: string;
  dailyTailorLimit: number;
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
              aria-label="Open navigation menu"
            >
              <Menu className="size-4" />
            </Button>
          </DialogTrigger>
          <DialogContent
            showCloseButton
            className="fixed top-0 left-0 flex h-full w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-0 rounded-none rounded-r-2xl border-r p-0 sm:max-w-xs"
          >
            <DialogTitle className="sr-only">Navigation</DialogTitle>
            <div className="flex h-full flex-col overflow-y-auto px-4 py-6">
              <RoleFitLogo size="sm" />
              <div className="mt-8 flex-1">
                <SidebarNav
                  isAdmin={isAdmin}
                  onNavigate={() => setOpen(false)}
                />
              </div>
              <div className="space-y-3">
                <PlanSummaryCard
                  planLabel={planLabel}
                  dailyTailorLimit={dailyTailorLimit}
                />
                <UserMenu session={session} />
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <RoleFitLogo size="xs" />
      </div>
      <Button size="sm" asChild>
        <Link href="/dashboard/new">
          <Sparkles data-icon="inline-start" />
          New
        </Link>
      </Button>
    </header>
  );
}
