"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChevronLeft,
  CircleAlert,
  Download,
  Loader2,
  Save,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PAGE_MODE_LABELS } from "@/lib/resume-layout";
import type { PageMode } from "@/types/resume";
import { cn } from "@/lib/utils";

type SaveState = "idle" | "saving" | "saved" | "error";

export function ResumeToolbar({
  title,
  subtitle,
  status,
  pageMode,
  onPageModeChange,
  dirty,
  saveState,
  exportMessage,
  hasPdf,
  pdfStale,
  exporting,
  onSave,
  onPdfAction,
}: {
  title: string;
  subtitle?: string | null;
  status: string;
  pageMode: PageMode;
  onPageModeChange: (mode: PageMode) => void;
  dirty: boolean;
  saveState: SaveState;
  exportMessage: { kind: "success" | "error"; text: string } | null;
  hasPdf: boolean;
  pdfStale: boolean;
  exporting: boolean;
  onSave: () => void;
  onPdfAction: () => void;
}) {
  const pageModes: PageMode[] = ["one-page", "two-page", "auto"];

  return (
    <div className="z-30 max-lg:sticky max-lg:top-0 max-lg:-mx-6 max-lg:border-b max-lg:bg-background/95 max-lg:px-6 max-lg:py-3 max-lg:backdrop-blur max-lg:supports-backdrop-filter:bg-background/80 lg:static lg:border-0 lg:bg-transparent lg:p-0">
      <div className="mx-auto flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild>
            <Link href="/dashboard" aria-label="Back to dashboard">
              <ChevronLeft />
            </Link>
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-semibold tracking-tight">
                {title}
              </h1>
              <Badge variant="secondary" className="rounded-full capitalize">
                {status}
              </Badge>
            </div>
            {subtitle && (
              <p className="truncate text-xs text-muted-foreground">
                {subtitle}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {dirty ? "Unsaved changes" : "All changes saved"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-0.5">
            <span className="hidden pl-2 text-[10px] font-medium text-muted-foreground sm:inline">
              Pages
            </span>
            {pageModes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onPageModeChange(mode)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  mode === pageMode
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {PAGE_MODE_LABELS[mode]}
              </button>
            ))}
          </div>

          {exportMessage && (
            <span
              className={
                exportMessage.kind === "success"
                  ? "flex items-center gap-1.5 text-xs text-emerald-600"
                  : "flex items-center gap-1.5 text-xs text-destructive"
              }
            >
              {exportMessage.kind === "success" ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <CircleAlert className="size-3.5" />
              )}
              {exportMessage.text}
            </span>
          )}
          {saveState === "error" && (
            <span className="flex items-center gap-1.5 text-xs text-destructive">
              <CircleAlert className="size-3.5" />
              Save failed
            </span>
          )}
          {saveState === "saved" && !dirty && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <CheckCircle2 className="size-3.5" />
              Saved
            </span>
          )}
          <Button
            variant="outline"
            onClick={onSave}
            disabled={saveState === "saving" || !dirty}
          >
            {saveState === "saving" ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Save data-icon="inline-start" />
            )}
            {saveState === "saving" ? "Saving…" : "Save"}
          </Button>
          <Button onClick={onPdfAction} disabled={exporting}>
            {exporting ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Download data-icon="inline-start" />
            )}
            {exporting
              ? hasPdf && !pdfStale && !dirty
                ? "Opening PDF…"
                : "Generating PDF…"
              : hasPdf && !pdfStale && !dirty
                ? "Download PDF"
                : "Export PDF"}
          </Button>
        </div>
      </div>
    </div>
  );
}
