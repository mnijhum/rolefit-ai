"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, FileQuestion, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ResumeA4Preview } from "@/components/resume/ResumeA4Preview";
import { ResumeAnalysisPanel } from "@/components/resume/ResumeAnalysisPanel";
import { ResumeEditorPanel } from "@/components/resume/ResumeEditorPanel";
import { ResumeToolbar } from "@/components/resume/ResumeToolbar";
import { useApi } from "@/hooks/use-api";
import { ApiError } from "@/lib/api";
import { formatUsageError } from "@/lib/usage-errors";
import type { PageMode, ResumeJson, ResumeVersion, SpacingMode } from "@/types/resume";

type SaveState = "idle" | "saving" | "saved" | "error";

function normalizeResumeJson(raw: unknown): ResumeJson | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  return {
    header:
      typeof data.header === "object"
        ? (data.header as ResumeJson["header"])
        : {},
    summary: typeof data.summary === "string" ? data.summary : "",
    skills: Array.isArray(data.skills) ? (data.skills as ResumeJson["skills"]) : [],
    experience: Array.isArray(data.experience)
      ? (data.experience as ResumeJson["experience"])
      : [],
    projects: Array.isArray(data.projects)
      ? (data.projects as ResumeJson["projects"])
      : [],
    education: Array.isArray(data.education)
      ? (data.education as ResumeJson["education"])
      : [],
    certifications: Array.isArray(data.certifications)
      ? (data.certifications as ResumeJson["certifications"])
      : [],
    settings:
      typeof data.settings === "object"
        ? (data.settings as ResumeJson["settings"])
        : {},
  };
}

export default function ResumeEditorPage({
  params,
}: {
  params: Promise<{ versionId: string }>;
}) {
  const { versionId } = use(params);
  const api = useApi();

  const [version, setVersion] = useState<ResumeVersion | null>(null);
  const [resumeJson, setResumeJson] = useState<ResumeJson | null>(null);
  const [loadError, setLoadError] = useState<{
    message: string;
    notFound: boolean;
    backendUnavailable: boolean;
  } | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [dirty, setDirty] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [pageMode, setPageMode] = useState<PageMode>("auto");
  const [pdfStale, setPdfStale] = useState(false);

  useEffect(() => {
    if (!api.isReady) return;
    let cancelled = false;
    api
      .getResumeVersion(versionId)
      .then((data) => {
        if (cancelled) return;
        const normalized = normalizeResumeJson(data.resume_json);
        if (!normalized) {
          setLoadError({
            message:
              "This version has invalid resume data. Try re-tailoring or contact support.",
            notFound: false,
            backendUnavailable: false,
          });
          return;
        }
        setVersion(data);
        setResumeJson(normalized);
      })
      .catch((err) => {
        if (cancelled) return;
        const is404 = err instanceof ApiError && err.status === 404;
        const isNetwork =
          err instanceof ApiError &&
          (err.status === 0 || err.message.toLowerCase().includes("fetch"));
        setLoadError({
          message: is404
            ? "This resume version does not exist or you do not have access."
            : isNetwork
              ? "Could not reach the backend. Make sure the API is running."
              : err instanceof ApiError
                ? err.message
                : "Something went wrong loading this version.",
          notFound: is404,
          backendUnavailable: isNetwork,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [versionId, api.isReady, api]);

  function handleChange(next: ResumeJson) {
    setResumeJson(next);
    setDirty(true);
    setPdfStale(true);
    if (saveState === "saved" || saveState === "error") setSaveState("idle");
  }

  const spacingMode: SpacingMode = resumeJson?.settings?.spacing ?? "normal";

  function handleSpacingChange(mode: SpacingMode) {
    if (!resumeJson) return;
    handleChange({
      ...resumeJson,
      settings: { ...resumeJson.settings, spacing: mode },
    });
  }

  async function handleSave() {
    if (!resumeJson || !api.isReady) return;
    setSaveState("saving");
    try {
      await api.updateResumeVersion(versionId, resumeJson);
      setSaveState("saved");
      setDirty(false);
    } catch (err) {
      setSaveState("error");
      if (err instanceof ApiError && err.status === 0) {
        setExportMessage({
          kind: "error",
          text: "Could not reach the backend. Make sure the API is running.",
        });
      }
    }
  }

  async function handleDownloadPdf() {
    if (!api.isReady) return;
    setExporting(true);
    setExportMessage(null);
    try {
      const result = await api.getResumePdfUrl(versionId);
      window.open(result.pdf_url, "_blank", "noopener");
    } catch (err) {
      setExportMessage({
        kind: "error",
        text: formatUsageError(err),
      });
    } finally {
      setExporting(false);
    }
  }

  async function handleExportPdf() {
    if (!resumeJson || !api.isReady) return;
    setExporting(true);
    setExportMessage(null);
    try {
      if (dirty) {
        await api.updateResumeVersion(versionId, resumeJson);
        setDirty(false);
        setSaveState("saved");
      }
      const result = await api.exportResumePdf(versionId);
      setPdfStale(false);
      setVersion((v) => (v ? { ...v, has_pdf: true, pdf_url: null } : v));
      setExportMessage({ kind: "success", text: "PDF ready" });
      window.open(result.pdf_url, "_blank", "noopener");
    } catch (err) {
      setExportMessage({
        kind: "error",
        text: formatUsageError(err),
      });
    } finally {
      setExporting(false);
    }
  }

  async function handlePdfAction() {
    const canDownload = version?.has_pdf && !pdfStale && !dirty;
    if (canDownload) {
      await handleDownloadPdf();
    } else {
      await handleExportPdf();
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-muted">
          <FileQuestion className="size-6 text-muted-foreground" />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          {loadError.notFound
            ? "Resume version not found"
            : loadError.backendUnavailable
              ? "Backend unavailable"
              : "Could not load this version"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{loadError.message}</p>
        <Button variant="outline" className="mt-6" asChild>
          <Link href="/dashboard">
            <ChevronLeft data-icon="inline-start" />
            Back to dashboard
          </Link>
        </Button>
      </div>
    );
  }

  if (!version || !resumeJson) {
    if (!api.isReady) {
      return (
        <div className="flex items-center justify-center gap-2 py-32 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading session…
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-2 py-32 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading resume version…
      </div>
    );
  }

  const subtitle =
    version.title && version.title.includes(" @ ")
      ? version.title.split(" @ ").slice(1).join(" @ ")
      : null;

  return (
    <div className="mx-auto flex w-full min-w-0 flex-col overflow-x-hidden lg:h-[calc(100dvh-8rem)] lg:min-h-0 lg:overflow-hidden">
      <div className="shrink-0">
        <ResumeToolbar
          title={version.title || "Untitled resume version"}
          subtitle={subtitle}
          status={version.status}
          pageMode={pageMode}
          onPageModeChange={setPageMode}
          dirty={dirty}
          saveState={saveState}
          exportMessage={exportMessage}
          hasPdf={version.has_pdf}
          pdfStale={pdfStale}
          exporting={exporting}
          onSave={handleSave}
          onPdfAction={handlePdfAction}
        />
      </div>

      <div className="mt-6 grid min-h-0 min-w-0 flex-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)_240px]">
        <div className="min-h-0 min-w-0 lg:overflow-y-auto lg:overscroll-contain">
          <ResumeAnalysisPanel analysis={version.analysis_json} />
        </div>

        <div className="min-h-0 min-w-0 overflow-y-auto rounded-2xl border bg-muted/40 p-3 sm:p-4 lg:overscroll-contain">
          <ResumeA4Preview
            value={resumeJson}
            onChange={handleChange}
            onPagesChange={setPageCount}
          />
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Click any text to edit it directly. Hover over bullets and skills to
            remove them. The dashed line shows where a new PDF page starts.
          </p>
        </div>

        <div className="min-h-0 min-w-0 lg:overflow-y-auto lg:overscroll-contain">
          <ResumeEditorPanel
            resumeJson={resumeJson}
            onResumeChange={handleChange}
            spacingMode={spacingMode}
            pageMode={pageMode}
            pageCount={pageCount}
            onSpacingChange={handleSpacingChange}
          />
        </div>
      </div>
    </div>
  );
}
