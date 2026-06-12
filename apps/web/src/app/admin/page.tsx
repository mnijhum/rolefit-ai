import {
  Download,
  FileText,
  Sparkles,
  UserCheck,
  UserCog,
  UserX,
  Users,
} from "lucide-react";
import { redirect } from "next/navigation";

import { AuditLogFeed } from "@/components/admin/audit-log-feed";
import {
  AdminForbiddenCard,
  AdminUnavailableCard,
} from "@/components/admin/admin-messages";
import { auth } from "@/auth";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminAuditLogs, getAdminUsage } from "@/lib/server-api";

export default async function AdminOverviewPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const [usageResult, logsResult] = await Promise.all([
    getAdminUsage(),
    getAdminAuditLogs({ page: 1, page_size: 10 }),
  ]);

  if (usageResult.ok === false && usageResult.reason === "forbidden") {
    return (
      <div className="mx-auto max-w-6xl space-y-6">
        <AdminForbiddenCard />
      </div>
    );
  }

  const usage = usageResult.ok ? usageResult.data : null;
  const logs = logsResult.ok ? logsResult.data.items : [];

  const stats = [
    { label: "Total users", value: usage?.total_users, icon: Users },
    { label: "Active users", value: usage?.active_users, icon: UserCheck },
    { label: "Suspended users", value: usage?.suspended_users, icon: UserX },
    { label: "Admin users", value: usage?.admin_users, icon: UserCog },
    {
      label: "Resume uploads",
      value: usage?.total_resumes,
      icon: FileText,
    },
    {
      label: "Resume generations",
      value: usage?.total_resume_versions,
      icon: Sparkles,
    },
    {
      label: "PDF exports (all time)",
      value: usage?.total_pdf_exports,
      icon: Download,
    },
    {
      label: "Tailorings today",
      value: usage?.today_tailor_count,
      icon: Sparkles,
    },
    {
      label: "PDF downloads today",
      value: usage?.today_pdf_download_count,
      icon: Download,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform-wide usage at a glance.
        </p>
      </div>

      {usage === null && <AdminUnavailableCard />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="rounded-2xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {stat.label}
                </span>
                <stat.icon className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {stat.value ?? "—"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {logsResult.ok === false && logsResult.reason === "forbidden" ? (
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Recent admin actions</CardTitle>
          </CardHeader>
          <CardContent>
            <AdminForbiddenCard />
          </CardContent>
        </Card>
      ) : (
        <AuditLogFeed logs={logs} />
      )}
    </div>
  );
}
