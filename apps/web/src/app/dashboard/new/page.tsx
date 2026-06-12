"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  CircleAlert,
  FileText,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { formatUsageError } from "@/lib/usage-errors";
import { cn } from "@/lib/utils";

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt"];
const MAX_SIZE_MB = 5;

const steps = [
  "Uploading resume",
  "Reading resume",
  "Comparing with job description",
  "Generating tailored draft",
];

export default function NewTailoringPage() {
  const router = useRouter();
  const api = useApi();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const loading = activeStep !== null;

  function selectFile(selected: File | null) {
    setError(null);
    setPreviewText(null);
    if (!selected) {
      setFile(null);
      return;
    }
    const valid = ACCEPTED_EXTENSIONS.some((ext) =>
      selected.name.toLowerCase().endsWith(ext),
    );
    if (!valid) {
      setError("Unsupported file type. Please use PDF, DOCX, or TXT.");
      return;
    }
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    setFile(selected);
  }

  async function handleGenerate() {
    setError(null);
    if (!file) {
      setError("Please select a resume file first.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste the job description.");
      return;
    }

    // Steps 2-4 happen inside a single backend call, so we advance the
    // indicator on a timer to reflect approximate progress.
    if (!api.isReady) {
      setError("Please sign in to continue.");
      return;
    }

    let timers: ReturnType<typeof setTimeout>[] = [];
    try {
      setActiveStep(0);
      const uploaded = await api.uploadResume(file);
      setPreviewText(uploaded.extracted_text_preview);

      setActiveStep(1);
      timers = [
        setTimeout(() => setActiveStep(2), 4000),
        setTimeout(() => setActiveStep(3), 10000),
      ];
      const result = await api.generateTailoredResume({
        resume_id: uploaded.id,
        title: title.trim() || null,
        company: company.trim() || null,
        job_description: jobDescription.trim(),
      });
      router.push(`/dashboard/resume/${result.version_id}`);
    } catch (err) {
      timers.forEach(clearTimeout);
      setActiveStep(null);
      setError(formatUsageError(err));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New tailoring</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload your resume and paste the job description you&apos;re applying
          for.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="size-4 text-primary" />
              Your resume
            </CardTitle>
            <CardDescription>
              We&apos;ll extract your experience and keep the original file
              safe.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS.join(",")}
              className="hidden"
              onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove file"
                  disabled={loading}
                  onClick={() => selectFile(null)}
                >
                  <X />
                </Button>
              </div>
            ) : (
              <button
                type="button"
                className="flex h-56 w-full flex-col items-center justify-center rounded-xl border cursor-pointer border-dashed bg-muted/30 px-6 text-center transition-colors hover:bg-muted/50"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  selectFile(e.dataTransfer.files?.[0] ?? null);
                }}
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-background shadow-sm">
                  <Upload className="size-5 text-muted-foreground" />
                </span>
                <p className="mt-4 text-sm font-medium">
                  Drop your resume here or click to browse
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PDF, DOCX, or TXT — up to {MAX_SIZE_MB} MB
                </p>
              </button>
            )}
            {previewText && (
              <div className="rounded-xl border bg-muted/20 p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Extracted text preview
                </p>
                <p className="mt-2 line-clamp-6 text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
                  {previewText}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Briefcase className="size-4 text-primary" />
              Job description
            </CardTitle>
            <CardDescription>
              Paste the full posting — more detail means a better tailored
              draft.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="job-title">Job title</Label>
                <Input
                  id="job-title"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={title}
                  disabled={loading}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="e.g. Acme Inc."
                  value={company}
                  disabled={loading}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Paste the job description here…"
                className="min-h-44 resize-y"
                value={jobDescription}
                disabled={loading}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                The AI tailors your resume truthfully — it only rewrites and
                reorders your real experience, never invents new facts.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <CircleAlert className="size-4 shrink-0" />
          {error}
        </div>
      )}

      <Card className="rounded-2xl shadow-sm">
        <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
          {loading ? (
            <ol className="space-y-1.5">
              {steps.map((step, i) => (
                <li
                  key={step}
                  className={cn(
                    "flex items-center gap-2 text-sm",
                    i < activeStep!
                      ? "text-muted-foreground"
                      : i === activeStep
                        ? "font-medium text-foreground"
                        : "text-muted-foreground/50",
                  )}
                >
                  {i < activeStep! ? (
                    <CheckCircle2 className="size-4 text-primary" />
                  ) : i === activeStep ? (
                    <Loader2 className="size-4 animate-spin text-primary" />
                  ) : (
                    <span className="inline-block size-4 rounded-full border border-border" />
                  )}
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              We&apos;ll analyze the match and generate a truthful, ATS-friendly
              draft you can review and edit before exporting.
            </p>
          )}
          <Button
            size="lg"
            className="px-6 cursor-pointer"
            disabled={loading}
            onClick={handleGenerate}
          >
            {loading ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Sparkles data-icon="inline-start" />
            )}
            {loading ? "Working…" : "Generate tailored resume"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
