"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileDown,
  Sparkles,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const slides = [
  {
    id: "upload",
    label: "Upload & paste",
    icon: Upload,
    title: "Add your resume and the job post",
    content: (
      <div className="space-y-3 text-left">
        <div className="flex items-center gap-3 rounded-xl border bg-background/80 px-3 py-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Upload className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Maya_Khan_Resume.pdf</p>
            <p className="text-xs text-muted-foreground">Uploaded · 248 KB</p>
          </div>
        </div>
        <div className="rounded-xl border bg-background/80 p-3">
          <p className="text-xs font-medium text-primary">
            Senior Product Designer · Northwind
          </p>
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
            Looking for a designer who can translate research into polished
            flows, partner with engineering, and ship accessible product
            experiences…
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "tailor",
    label: "Tailor with AI",
    icon: Sparkles,
    title: "Get a truthful, role-specific draft",
    content: (
      <div className="space-y-3 text-left">
        <div className="flex items-center justify-between rounded-xl border bg-background/80 px-3 py-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            Match score
          </span>
          <span className="text-lg font-semibold tabular-nums text-emerald-600">
            84%
          </span>
        </div>
        <div className="rounded-xl border bg-background/80 p-3">
          <p className="text-xs font-medium">Strong matches</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              "Design systems",
              "User research",
              "Figma",
              "Cross-functional",
            ].map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="rounded-full text-[10px] font-normal"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          RoleFit rewrites your real experience — it never adds employers,
          titles, or skills you don&apos;t have.
        </p>
      </div>
    ),
  },
  {
    id: "export",
    label: "Edit & export",
    icon: FileDown,
    title: "Polish in the editor, export PDF",
    content: (
      <div className="space-y-3 text-left">
        <div className="rounded-xl border bg-white p-3 shadow-sm">
          <p className="text-sm font-semibold tracking-tight">Maya Khan</p>
          <p className="text-[11px] text-muted-foreground">
            Product Designer · San Francisco
          </p>
          <div className="mt-3 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Experience
            </p>
            <p className="text-[11px] leading-snug text-foreground/90">
              Led end-to-end redesign of onboarding, improving activation by 18%
              while partnering with PM and engineering.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-800">
          <CheckCircle2 className="size-3.5 shrink-0" />
          PDF ready · private secure download
        </div>
      </div>
    ),
  },
] as const;

const INTERVAL_MS = 4500;

export function HeroWorkflow() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = slides[active];
  const Icon = slide.icon;

  return (
    <div
      className="mx-auto mt-14 w-full max-w-lg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="rounded-2xl border border-border/80 bg-card/90 p-1 shadow-lg shadow-indigo-950/4 backdrop-blur-sm">
        <div className="rounded-[calc(1rem-4px)] border bg-linear-to-b from-background to-muted/20 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
              <div className="text-left">
                <p className="text-xs font-medium text-primary">
                  {slide.label}
                </p>
                <p className="text-sm font-medium leading-snug">
                  {slide.title}
                </p>
              </div>
            </div>
            <ArrowRight className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
          </div>

          <div key={slide.id} className="animate-in fade-in-0 duration-500">
            {slide.content}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {slides.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show step ${index + 1}: ${item.label}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  index === active
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-border hover:bg-muted-foreground/40",
                )}
                onClick={() => setActive(index)}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        A quick look at the flow — upload, tailor, edit, and export.
      </p>
    </div>
  );
}
