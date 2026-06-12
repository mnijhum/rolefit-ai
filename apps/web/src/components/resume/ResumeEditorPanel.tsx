"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  SPACING_MODES,
  SPACING_PRESETS,
} from "@/lib/resume-layout";
import type {
  PageMode,
  ResumeJson,
  SpacingMode,
} from "@/types/resume";
import { cn } from "@/lib/utils";

function PageGuidance({
  pageMode,
  pageCount,
}: {
  pageMode: PageMode;
  pageCount: number;
}) {
  let message: string | null = null;
  let tone: "ok" | "warn" = "ok";

  if (pageMode === "one-page" && pageCount > 1) {
    message =
      "This resume exceeds one page. Switch to two-page mode or shorten content.";
    tone = "warn";
  } else if (pageMode === "two-page" && pageCount > 2) {
    message =
      "Content exceeds two pages. Switch to auto mode or shorten content.";
    tone = "warn";
  } else if (pageMode === "two-page" && pageCount === 2) {
    message = "Content spans two pages.";
  } else if (pageMode === "auto" && pageCount > 1) {
    message = `Estimated ${pageCount} pages based on current content.`;
  }

  if (!message) return null;

  return (
    <p
      className={cn(
        "rounded-lg border px-3 py-2 text-xs leading-relaxed",
        tone === "warn"
          ? "border-orange-200 bg-orange-50 text-orange-800"
          : "border-border bg-muted/30 text-muted-foreground",
      )}
    >
      {message}
    </p>
  );
}

function SectionControls({
  value,
  onChange,
}: {
  value: ResumeJson;
  onChange: (next: ResumeJson) => void;
}) {
  const experience = value.experience ?? [];
  const projects = value.projects ?? [];
  const education = value.education ?? [];
  const skills = value.skills ?? [];
  const certifications = value.certifications ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium">Experience</span>
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            onChange({
              ...value,
              experience: [
                ...experience,
                {
                  title: "",
                  company: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                  bullets: [""],
                },
              ],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Add
        </Button>
      </div>
      {experience.map((entry, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 px-2.5 py-1.5 text-xs"
        >
          <span className="truncate text-muted-foreground">
            {entry.title || entry.company || `Experience ${i + 1}`}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Remove experience"
            onClick={() =>
              onChange({
                ...value,
                experience: experience.filter((_, j) => j !== i),
              })
            }
          >
            <Trash2 className="size-3 text-muted-foreground" />
          </Button>
        </div>
      ))}

      <Separator />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium">Projects</span>
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            onChange({
              ...value,
              projects: [
                ...projects,
                {
                  name: "",
                  description: "",
                  tech_stack: [],
                  bullets: [""],
                },
              ],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Add
        </Button>
      </div>
      {projects.map((entry, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 px-2.5 py-1.5 text-xs"
        >
          <span className="truncate text-muted-foreground">
            {entry.name || `Project ${i + 1}`}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Remove project"
            onClick={() =>
              onChange({
                ...value,
                projects: projects.filter((_, j) => j !== i),
              })
            }
          >
            <Trash2 className="size-3 text-muted-foreground" />
          </Button>
        </div>
      ))}

      <Separator />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium">Education</span>
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            onChange({
              ...value,
              education: [
                ...education,
                {
                  institution: "",
                  degree: "",
                  location: "",
                  start_date: "",
                  end_date: "",
                },
              ],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Add
        </Button>
      </div>
      {education.map((entry, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 px-2.5 py-1.5 text-xs"
        >
          <span className="truncate text-muted-foreground">
            {entry.institution || entry.degree || `Education ${i + 1}`}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Remove education"
            onClick={() =>
              onChange({
                ...value,
                education: education.filter((_, j) => j !== i),
              })
            }
          >
            <Trash2 className="size-3 text-muted-foreground" />
          </Button>
        </div>
      ))}

      <Separator />

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            onChange({
              ...value,
              skills: [...skills, { category: "", items: [] }],
            })
          }
        >
          <Plus data-icon="inline-start" />
          Skill category
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() =>
            onChange({ ...value, certifications: [...certifications, ""] })
          }
        >
          <Plus data-icon="inline-start" />
          Certification
        </Button>
      </div>
    </div>
  );
}

export function ResumeEditorPanel({
  resumeJson,
  onResumeChange,
  spacingMode,
  pageMode,
  pageCount,
  onSpacingChange,
}: {
  resumeJson: ResumeJson;
  onResumeChange: (next: ResumeJson) => void;
  spacingMode: SpacingMode;
  pageMode: PageMode;
  pageCount: number;
  onSpacingChange: (mode: SpacingMode) => void;
}) {
  return (
    <div className="space-y-4">
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Layout</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Spacing
            </p>
            <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-1">
              {SPACING_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSpacingChange(mode)}
                  className={cn(
                    "w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                    mode === spacingMode
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {SPACING_PRESETS[mode].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border bg-muted/20 px-3 py-2.5">
            <span className="text-xs text-muted-foreground">Estimated pages</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium",
                pageCount > 1
                  ? "bg-amber-100 text-amber-700"
                  : "bg-emerald-100 text-emerald-700",
              )}
            >
              {pageCount > 1 ? `${pageCount} pages` : "1 page"}
            </span>
          </div>

          <PageGuidance pageMode={pageMode} pageCount={pageCount} />
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Sections</CardTitle>
        </CardHeader>
        <CardContent>
          <SectionControls value={resumeJson} onChange={onResumeChange} />
        </CardContent>
      </Card>
    </div>
  );
}
