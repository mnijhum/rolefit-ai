import { Badge } from "@/components/ui/badge";

const DEFAULT_DAILY_TAILOR_LIMIT = 3;
const DEFAULT_DAILY_PDF_LIMIT = 3;

export function effectiveDailyTailorLimit(
  value: number | null | undefined,
): number {
  return value ?? DEFAULT_DAILY_TAILOR_LIMIT;
}

export function effectiveDailyPdfLimit(value: number | null | undefined): number {
  return value ?? DEFAULT_DAILY_PDF_LIMIT;
}

export function PlanSummaryCard({
  planLabel,
  dailyTailorLimit,
}: {
  planLabel: string;
  dailyTailorLimit: number;
}) {
  return (
    <div className="rounded-xl border bg-muted/40 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium capitalize">{planLabel} plan</span>
        <Badge variant="secondary" className="rounded-full text-xs">
          Beta
        </Badge>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {dailyTailorLimit} tailoring{dailyTailorLimit === 1 ? "" : "s"} per day
        while in beta.
      </p>
    </div>
  );
}
