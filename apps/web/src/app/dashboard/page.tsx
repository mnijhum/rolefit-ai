import Link from "next/link";
import { ArrowRight, FileDown, FileText, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";

import { UsageCard } from "@/components/dashboard/usage-card";
import { PdfDownloadButton } from "@/components/resume/PdfDownloadButton";
import { auth } from "@/auth";
import { syncCurrentUser } from "@/lib/auth/sync-user";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchResumeVersions, getMyUsage } from "@/lib/server-api";
import { cn } from "@/lib/utils";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function scoreColor(score: number | null): string {
  if (score == null) return "text-muted-foreground";
  if (score >= 70) return "text-emerald-600";
  if (score >= 40) return "text-amber-600";
  return "text-red-600";
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  await syncCurrentUser();

  const [versions, usage] = await Promise.all([
    fetchResumeVersions(),
    getMyUsage(),
  ]);

  const suspended = usage?.status === "suspended";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your resumes and tailored versions.
        </p>
      </div>

      <UsageCard usage={usage} />

      {!suspended && (
        <Card className="relative overflow-hidden rounded-2xl shadow-sm">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_100%_at_100%_0%,oklch(0.95_0.03_275/.7),transparent)]"
          />
          <CardContent className="relative flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Welcome back
              </h2>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                Start a new tailoring to turn your resume into a role-specific
                draft, ready to edit and export.
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard/new">
                <Sparkles data-icon="inline-start" />
                New tailored resume
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Recent resume versions</CardTitle>
          <CardDescription>
            {versions === null
              ? "Backend unavailable — start the API to see your versions."
              : versions.length === 0
                ? "Tailored drafts will appear here."
                : `${versions.length} version${versions.length === 1 ? "" : "s"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {versions === null || versions.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-muted">
                <FileText className="size-5 text-muted-foreground" />
              </span>
              <h3 className="mt-4 font-medium">
                {versions === null
                  ? "Could not reach the backend"
                  : "No tailored resumes yet"}
              </h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                {versions === null
                  ? "Make sure the API is running, then reload this page."
                  : "Upload a resume and tailor it to your first job description to get started."}
              </p>
              {versions !== null && !suspended && (
                <Button variant="outline" className="mt-6" asChild>
                  <Link href="/dashboard/new">
                    Start your first tailoring
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <ul className="divide-y">
              {versions.map((version) => (
                <li
                  key={version.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium">
                        {version.title || "Untitled version"}
                      </p>
                      <Badge
                        variant="secondary"
                        className="rounded-full capitalize"
                      >
                        {version.status}
                      </Badge>
                      {version.has_pdf && (
                        <Badge
                          variant="outline"
                          className="rounded-full border-emerald-200 bg-emerald-50 text-emerald-700"
                        >
                          <FileDown className="size-3" />
                          PDF
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Created {formatDate(version.created_at)}
                      {version.updated_at !== version.created_at && (
                        <> · Updated {formatDate(version.updated_at)}</>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        scoreColor(version.match_score),
                      )}
                    >
                      {version.match_score != null
                        ? `${version.match_score}% match`
                        : "No score"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {version.has_pdf && (
                        <PdfDownloadButton versionId={version.id} />
                      )}
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/resume/${version.id}`}>
                          {version.has_pdf ? "Open" : "Open editor"}
                          <ArrowRight data-icon="inline-end" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
