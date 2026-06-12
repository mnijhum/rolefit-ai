import { redirect } from "next/navigation";

import { SyncUserGate } from "@/components/auth/sync-user-gate";
import { UserMenu } from "@/components/auth/user-menu";
import { RoleFitLogo } from "@/components/brand/rolefit-logo";
import { DashboardMobileNav } from "@/components/dashboard/dashboard-mobile-nav";
import {
  effectiveDailyTailorLimit,
  PlanSummaryCard,
} from "@/components/dashboard/plan-summary-card";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { auth } from "@/auth";
import { getCurrentBackendUser, isAdminUser } from "@/lib/current-user";
import { syncCurrentUser } from "@/lib/auth/sync-user";
import { getMyUsage } from "@/lib/server-api";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/login");
  }

  // Server-side sync on first render (client gate retries via /api/user/sync).
  const synced = await syncCurrentUser();
  const backendUser = await getCurrentBackendUser();
  const usage = await getMyUsage();
  const isAdmin = isAdminUser(backendUser);
  const planLabel = usage?.plan ?? backendUser?.plan ?? synced?.plan ?? "Free";
  const dailyTailorLimit = effectiveDailyTailorLimit(
    usage?.daily_tailor_limit ?? backendUser?.daily_tailor_limit,
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-background px-4 py-6 md:flex">
        <div className="px-2">
          <RoleFitLogo size="sm" />
        </div>
        <div className="mt-8 flex-1">
          <SidebarNav isAdmin={isAdmin} />
        </div>
        <div className="space-y-3">
          <PlanSummaryCard
            planLabel={planLabel}
            dailyTailorLimit={dailyTailorLimit}
          />
          <UserMenu session={session} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardMobileNav
          session={session}
          isAdmin={isAdmin}
          planLabel={planLabel}
          dailyTailorLimit={dailyTailorLimit}
        />
        <main className="min-w-0 flex-1 overflow-x-hidden px-6 py-8 lg:px-10">
          <SyncUserGate key={session.user.email}>{children}</SyncUserGate>
        </main>
      </div>
    </div>
  );
}
