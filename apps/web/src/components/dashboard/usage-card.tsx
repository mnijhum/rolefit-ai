import Link from "next/link";
import { AlertTriangle, Ban, FileDown, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { UserUsage } from "@/types/usage";
import { cn } from "@/lib/utils";

function UsageMeter({
  label,
  used,
  limit,
  remaining,
}: {
  label: string;
  used: number;
  limit: number;
  remaining: number;
}) {
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  const nearLimit = remaining <= 1 && remaining > 0;
  const atLimit = remaining === 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span
          className={cn(
            "font-medium tabular-nums",
            atLimit && "text-destructive",
            nearLimit && !atLimit && "text-amber-600",
          )}
        >
          {used} / {limit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            atLimit ? "bg-destructive" : nearLimit ? "bg-amber-500" : "bg-primary",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function UsageCard({ usage }: { usage: UserUsage | null }) {
  if (!usage) {
    return (
      <Card className="rounded-2xl border-amber-200 bg-amber-50/60 shadow-sm">
        <CardContent className="p-4 text-sm text-amber-800">
          Usage data unavailable — make sure the API is running.
        </CardContent>
      </Card>
    );
  }

  const suspended = usage.status === "suspended";
  const tailorNearLimit =
    usage.remaining_tailors_today <= 1 && usage.remaining_tailors_today > 0;
  const pdfNearLimit =
    usage.remaining_pdfs_today <= 1 && usage.remaining_pdfs_today > 0;
  const showWarning =
    !suspended &&
    (tailorNearLimit ||
      pdfNearLimit ||
      usage.remaining_tailors_today === 0 ||
      usage.remaining_pdfs_today === 0);

  return (
    <div className="space-y-4">
      {suspended && (
        <Card className="rounded-2xl border-red-200 bg-red-50/60 shadow-sm">
          <CardContent className="flex items-start gap-3 p-4">
            <Ban className="mt-0.5 size-4 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-900">
                Account suspended
              </p>
              <p className="mt-1 text-sm text-red-800">
                Your account is suspended. Please contact support to restore
                access. New tailoring and PDF exports are disabled.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Today&apos;s usage</CardTitle>
              <CardDescription>
                <span className="capitalize">{usage.plan}</span> plan · resets
                daily
              </CardDescription>
            </div>
            <Badge variant="secondary" className="rounded-full capitalize">
              {usage.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <UsageMeter
            label="Tailored resumes"
            used={usage.today_tailor_count}
            limit={usage.daily_tailor_limit}
            remaining={usage.remaining_tailors_today}
          />
          <UsageMeter
            label="PDF exports"
            used={usage.today_pdf_download_count}
            limit={usage.daily_pdf_limit}
            remaining={usage.remaining_pdfs_today}
          />

          {showWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p>
                {usage.remaining_tailors_today === 0 &&
                usage.remaining_pdfs_today === 0
                  ? "You have reached both daily limits. They reset tomorrow."
                  : usage.remaining_tailors_today === 0
                    ? "You have reached your daily tailoring limit."
                    : usage.remaining_pdfs_today === 0
                      ? "You have reached your daily PDF export limit."
                      : "You are close to your daily limit. Plan your remaining actions accordingly."}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {suspended ? (
              <Button size="sm" disabled>
                <Sparkles data-icon="inline-start" />
                New tailoring
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link href="/dashboard/new">
                  <Sparkles data-icon="inline-start" />
                  New tailoring
                  <span className="text-xs opacity-70">
                    ({usage.remaining_tailors_today} left)
                  </span>
                </Link>
              </Button>
            )}
            {!suspended && usage.remaining_pdfs_today === 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <FileDown className="size-3.5" />
                No PDF exports remaining today
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
