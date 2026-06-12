"use client";

import {
  CircleAlert,
  Lightbulb,
  Sparkles,
  Target,
  ThumbsUp,
  TriangleAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { GapAnalysis } from "@/types/resume";
import { cn } from "@/lib/utils";

function BadgeList({
  label,
  items,
  className,
}: {
  label: string;
  items: string[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <Badge
            key={item}
            variant="outline"
            className={cn(
              "h-auto max-w-full rounded-lg font-normal whitespace-normal",
              className,
            )}
          >
            {item}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export function ResumeAnalysisPanel({
  analysis,
}: {
  analysis: GapAnalysis | null;
}) {
  const score = analysis?.match_score;
  const scoreColor =
    score == null
      ? "bg-muted-foreground"
      : score >= 70
        ? "bg-emerald-500"
        : score >= 40
          ? "bg-amber-500"
          : "bg-red-500";

  return (
    <Card className="h-fit rounded-2xl shadow-sm lg:sticky lg:top-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-primary" />
          AI analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Target className="size-3.5" />
              Match score
            </p>
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {score ?? "—"}
              {score != null && (
                <span className="text-sm text-muted-foreground">/100</span>
              )}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
            <div
              className={cn("h-1.5 rounded-full transition-all", scoreColor)}
              style={{ width: `${score ?? 0}%` }}
            />
          </div>
        </div>

        {(analysis?.warnings?.length ?? 0) > 0 && (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <TriangleAlert className="size-3.5" />
              Honesty check
            </p>
            {analysis!.warnings!.map((warning) => (
              <p
                key={warning}
                className="text-xs leading-relaxed text-amber-800"
              >
                {warning}
              </p>
            ))}
          </div>
        )}

        <BadgeList
          label="Strong matches"
          items={analysis?.strong_matches ?? []}
          className="border-emerald-200 bg-emerald-50 text-emerald-700"
        />
        <BadgeList
          label="Missing keywords"
          items={analysis?.missing_keywords ?? []}
          className="border-amber-200 bg-amber-50 text-amber-700"
        />
        <BadgeList
          label="Missing skills"
          items={analysis?.missing_skills ?? []}
          className="border-amber-200 bg-amber-50 text-amber-700"
        />

        {(analysis?.weak_sections?.length ?? 0) > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Weak sections
            </p>
            <ul className="mt-2 space-y-1.5">
              {analysis!.weak_sections!.map((item) => (
                <li
                  key={item}
                  className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                >
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(analysis?.recommendations?.length ?? 0) > 0 && (
          <>
            <Separator />
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Recommendations
              </p>
              <ul className="mt-2 space-y-2">
                {analysis!.recommendations!.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                  >
                    <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {!analysis && (
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ThumbsUp className="mt-0.5 size-3.5 shrink-0" />
            No analysis available for this version.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
