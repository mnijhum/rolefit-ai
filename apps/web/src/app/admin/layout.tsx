import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { SyncUserGate } from "@/components/auth/sync-user-gate";
import { UserMenu } from "@/components/auth/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { AdminSidebarNav } from "@/components/admin/sidebar-nav";
import { RoleFitLogo } from "@/components/brand/rolefit-logo";
import { auth } from "@/auth";
import { getCurrentBackendUser } from "@/lib/current-user";
import { syncCurrentUser } from "@/lib/auth/sync-user";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/login");
  }

  await syncCurrentUser();

  const backendUser = await getCurrentBackendUser();
  if (!backendUser) {
    redirect("/dashboard");
  }
  if (backendUser.role !== "admin") {
    redirect("/dashboard");
  }
  if (backendUser.status !== "active") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-background px-4 py-6 md:flex">
        <div className="space-y-3 px-2">
          <RoleFitLogo size="sm" href="/dashboard" />
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight">
              Admin portal
            </span>
            <Badge variant="secondary" className="rounded-full text-xs capitalize">
              {backendUser.role}
            </Badge>
          </Link>
        </div>
        <div className="mt-8 flex-1">
          <AdminSidebarNav />
        </div>
        <div className="space-y-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft data-icon="inline-start" />
              Back to app
            </Link>
          </Button>
          <UserMenu session={session} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminMobileNav session={session} role={backendUser.role} />
        <main className="flex-1 px-6 py-8 lg:px-10">
          <SyncUserGate key={session.user.email}>{children}</SyncUserGate>
        </main>
      </div>
    </div>
  );
}
