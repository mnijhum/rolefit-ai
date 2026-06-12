"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ResumeSectionEditor } from "@/components/resume/ResumeSectionEditor";
import {
  A4_CONTENT_HEIGHT_PX,
  A4_HEIGHT_PX,
  A4_MARGIN_PX,
  A4_WIDTH_PX,
  SPACING_PRESETS,
} from "@/lib/resume-layout";
import type { ExperienceEntry, ProjectEntry, ResumeJson } from "@/types/resume";
import { cn } from "@/lib/utils";

const inlineClass =
  "-mx-1 rounded-sm bg-transparent px-1 transition-colors outline-none " +
  "hover:bg-indigo-50/70 focus:bg-indigo-50/70 focus:ring-1 focus:ring-indigo-200 " +
  "placeholder:text-neutral-300";

function InlineInput({
  value,
  onChange,
  placeholder,
  className,
  autoSize = false,
}: {
  value: string | undefined;
  onChange: (next: string) => void;
  placeholder: string;
  className?: string;
  /** Grow with content (dates, locations, contacts) so text is never clipped. */
  autoSize?: boolean;
}) {
  const length = Math.max((value ?? "").length, placeholder.length);
  return (
    <input
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inlineClass, autoSize && "max-w-full", className)}
      style={autoSize ? { width: `calc(${length}ch + 0.75rem)` } : undefined}
    />
  );
}

function InlineTextarea({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string | undefined;
  onChange: (next: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <textarea
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      rows={1}
      className={cn(
        inlineClass,
        "field-sizing-content w-full resize-none",
        className,
      )}
    />
  );
}

function DateRange({
  start,
  end,
  onStart,
  onEnd,
}: {
  start: string | undefined;
  end: string | undefined;
  onStart: (next: string) => void;
  onEnd: (next: string) => void;
}) {
  return (
    <span className="inline-flex shrink-0 items-baseline justify-end justify-self-end whitespace-nowrap text-[10px] text-[#555]">
      <InlineInput
        value={start}
        placeholder="Start"
        onChange={onStart}
        autoSize
        className="text-right"
      />
      <span className="px-0.5">–</span>
      <InlineInput
        value={end}
        placeholder="End"
        onChange={onEnd}
        autoSize
        className="text-right"
      />
    </span>
  );
}

/** Shared grid for title/company (left) and dates/location (right). */
function entryHeadGridClass() {
  return "grid grid-cols-[1fr_auto] items-baseline gap-x-3";
}

function BulletEditor({
  bullets,
  onChange,
}: {
  bullets: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div
      className="group/bullets relative mt-[2px] pl-[5px]"
      style={{
        rowGap: "var(--li-gap)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {bullets.map((bullet, i) => (
        <div key={i} className="group/bullet flex items-start gap-[6px]">
          <span className="text-neutral-500 select-none">•</span>
          <InlineTextarea
            value={bullet}
            placeholder="Describe an achievement…"
            onChange={(text) =>
              onChange(bullets.map((b, j) => (j === i ? text : b)))
            }
          />
          <button
            type="button"
            aria-label="Remove bullet"
            className="text-neutral-300 opacity-0 transition-opacity group-hover/bullet:opacity-100 hover:text-red-500"
            onClick={() => onChange(bullets.filter((_, j) => j !== i))}
          >
            <X className="size-3" />
          </button>
        </div>
      ))}
      {/* Absolutely positioned so it never adds height to the page estimate. */}
      <Button
        variant="ghost"
        size="xs"
        className="pointer-events-none absolute -bottom-5 left-2 z-10 h-5 rounded-md border bg-white text-muted-foreground opacity-0 shadow-xs transition-opacity group-hover/bullets:pointer-events-auto group-hover/bullets:opacity-100"
        onClick={() => onChange([...bullets, ""])}
      >
        <Plus data-icon="inline-start" />
        Add bullet
      </Button>
    </div>
  );
}

export function ResumeA4Preview({
  value,
  onChange,
  onPagesChange,
}: {
  value: ResumeJson;
  onChange: (next: ResumeJson) => void;
  onPagesChange?: (pages: number) => void;
}) {
  const header = value.header ?? {};
  const skills = value.skills ?? [];
  const experience = value.experience ?? [];
  const projects = value.projects ?? [];
  const education = value.education ?? [];
  const certifications = value.certifications ?? [];
  const spacing = SPACING_PRESETS[value.settings?.spacing ?? "normal"];

  const contentRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      setScale(Math.min(1, el.clientWidth / A4_WIDTH_PX));
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const next = Math.max(
        1,
        Math.ceil(el.offsetHeight / A4_CONTENT_HEIGHT_PX),
      );
      setPages((prev) => (prev === next ? prev : next));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onPagesChange?.(pages);
  }, [pages, onPagesChange]);

  const patch = (next: Partial<ResumeJson>) => onChange({ ...value, ...next });
  const patchHeader = (field: string, text: string) =>
    patch({ header: { ...header, [field]: text } });
  const patchExperience = (i: number, next: Partial<ExperienceEntry>) =>
    patch({
      experience: experience.map((e, j) => (j === i ? { ...e, ...next } : e)),
    });
  const patchProject = (i: number, next: Partial<ProjectEntry>) =>
    patch({
      projects: projects.map((p, j) => (j === i ? { ...p, ...next } : p)),
    });

  const contactFields = [
    ["phone", "Phone"],
    ["email", "Email"],
    ["github", "GitHub"],
    ["linkedin", "LinkedIn"],
    ["portfolio", "Portfolio"],
    ["location", "Location"],
  ] as const;

  const pageHeight = pages * A4_HEIGHT_PX;
  const scaledWidth = A4_WIDTH_PX * scale;
  const scaledHeight = pageHeight * scale;

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div
        className="mx-auto"
        style={{ width: scaledWidth, height: scaledHeight }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            width: A4_WIDTH_PX,
            height: pageHeight,
          }}
        >
          <div
            className="relative rounded-sm border bg-white text-[10.5px] text-[#1a1a1a] shadow-lg shadow-black/6"
            style={
              {
                width: A4_WIDTH_PX,
                minHeight: pageHeight,
                padding: A4_MARGIN_PX,
                fontFamily: "Arial, Helvetica, sans-serif",
                lineHeight: "var(--lh)",
                "--lh": spacing.lh,
                "--section-gap": spacing.sectionGap,
                "--entry-gap": spacing.entryGap,
                "--li-gap": spacing.liGap,
                "--header-mb": spacing.headerMb,
                "--title-mb": spacing.titleMb,
              } as React.CSSProperties
            }
          >
            {/* Page-break indicators */}
            {Array.from({ length: pages - 1 }, (_, n) => (
              <div
                key={n}
                aria-hidden
                className="pointer-events-none absolute right-0 left-0 z-20"
                style={{ top: A4_MARGIN_PX + (n + 1) * A4_CONTENT_HEIGHT_PX }}
              >
                <div className="border-t-2 border-dashed border-red-300" />
                <span className="absolute -top-2.5 right-2 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-medium text-red-500">
                  Page {n + 2} starts here
                </span>
              </div>
            ))}

            <div ref={contentRef}>
              {/* Header */}
              <div
                className="text-center"
                style={{ marginBottom: "var(--header-mb)" }}
              >
                <InlineInput
                  value={header.full_name}
                  placeholder="Full name"
                  onChange={(text) => patchHeader("full_name", text)}
                  className="w-full text-center text-[22px] leading-tight font-bold tracking-[0.3px]"
                />
                <div className="mt-[3px] flex flex-wrap items-baseline justify-center gap-x-1.5 text-[10px] text-[#444]">
                  {contactFields.map(([field, label]) => (
                    <InlineInput
                      key={field}
                      value={header[field]}
                      placeholder={label}
                      onChange={(text) => patchHeader(field, text)}
                      autoSize
                      className="text-center"
                    />
                  ))}
                </div>
              </div>

              <div
                className="flex flex-col"
                style={{ rowGap: "var(--section-gap)" }}
              >
                {/* Summary */}
                <ResumeSectionEditor title="Summary">
                  <InlineTextarea
                    value={value.summary}
                    placeholder="A short professional summary targeting this role…"
                    onChange={(text) => patch({ summary: text })}
                    className="text-[#333]"
                  />
                </ResumeSectionEditor>

                {/* Skills */}
                <ResumeSectionEditor
                  title="Skills"
                  addLabel="Add category"
                  onAdd={() =>
                    patch({ skills: [...skills, { category: "", items: [] }] })
                  }
                >
                  <div>
                    {skills.length === 0 && (
                      <p className="text-neutral-400">
                        No skills yet — add a category.
                      </p>
                    )}
                    {skills.map((group, i) => (
                      <div
                        key={i}
                        className="group/skill flex items-start gap-1.5"
                      >
                        <InlineInput
                          value={group.category}
                          placeholder="Category"
                          onChange={(text) =>
                            patch({
                              skills: skills.map((s, j) =>
                                j === i ? { ...s, category: text } : s,
                              ),
                            })
                          }
                          className="w-40 shrink-0 font-bold"
                        />
                        <InlineInput
                          value={(group.items ?? []).join(", ")}
                          placeholder="Comma-separated skills"
                          onChange={(text) =>
                            patch({
                              skills: skills.map((s, j) =>
                                j === i
                                  ? {
                                      ...s,
                                      items: text
                                        .split(",")
                                        .map((item) => item.trim())
                                        .filter(Boolean),
                                    }
                                  : s,
                              ),
                            })
                          }
                          className="w-full"
                        />
                        <button
                          type="button"
                          aria-label="Remove category"
                          className="text-neutral-300 opacity-0 transition-opacity group-hover/skill:opacity-100 hover:text-red-500"
                          onClick={() =>
                            patch({ skills: skills.filter((_, j) => j !== i) })
                          }
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </ResumeSectionEditor>

                {/* Experience */}
                {experience.length > 0 && (
                  <ResumeSectionEditor title="Experience">
                    <div
                      className="flex flex-col"
                      style={{ rowGap: "var(--entry-gap)" }}
                    >
                      {experience.map((entry, i) => (
                        <div key={i}>
                          <div className={entryHeadGridClass()}>
                            <InlineInput
                              value={entry.title}
                              placeholder="Job title"
                              onChange={(text) =>
                                patchExperience(i, { title: text })
                              }
                              className="min-w-0 text-[11px] font-bold"
                            />
                            <DateRange
                              start={entry.start_date}
                              end={entry.end_date}
                              onStart={(text) =>
                                patchExperience(i, { start_date: text })
                              }
                              onEnd={(text) =>
                                patchExperience(i, { end_date: text })
                              }
                            />
                            <InlineInput
                              value={entry.company}
                              placeholder="Company"
                              onChange={(text) =>
                                patchExperience(i, { company: text })
                              }
                              className="min-w-0 text-[#444]"
                            />
                            <InlineInput
                              value={entry.location}
                              placeholder="Location"
                              onChange={(text) =>
                                patchExperience(i, { location: text })
                              }
                              autoSize
                              className="justify-self-end text-right"
                            />
                          </div>
                          <BulletEditor
                            bullets={entry.bullets ?? []}
                            onChange={(bullets) =>
                              patchExperience(i, { bullets })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </ResumeSectionEditor>
                )}

                {/* Projects */}
                {projects.length > 0 && (
                  <ResumeSectionEditor title="Projects">
                    <div
                      className="flex flex-col"
                      style={{ rowGap: "var(--entry-gap)" }}
                    >
                      {projects.map((project, i) => (
                        <div key={i}>
                          <InlineInput
                            value={project.name}
                            placeholder="Project name"
                            onChange={(text) => patchProject(i, { name: text })}
                            className="w-full text-[11px] font-bold"
                          />
                          <InlineTextarea
                            value={project.description}
                            placeholder="Short description…"
                            onChange={(text) =>
                              patchProject(i, { description: text })
                            }
                            className="text-[#333]"
                          />
                          <InlineInput
                            value={(project.tech_stack ?? []).join(", ")}
                            placeholder="Tech stack (comma-separated)"
                            onChange={(text) =>
                              patchProject(i, {
                                tech_stack: text
                                  .split(",")
                                  .map((item) => item.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="w-full text-[10px] text-[#555] italic"
                          />
                          <BulletEditor
                            bullets={project.bullets ?? []}
                            onChange={(bullets) => patchProject(i, { bullets })}
                          />
                        </div>
                      ))}
                    </div>
                  </ResumeSectionEditor>
                )}

                {/* Education */}
                {education.length > 0 && (
                  <ResumeSectionEditor title="Education">
                    <div
                      className="flex flex-col"
                      style={{ rowGap: "var(--entry-gap)" }}
                    >
                      {education.map((entry, i) => (
                        <div key={i}>
                          <div className={entryHeadGridClass()}>
                            <InlineInput
                              value={entry.institution}
                              placeholder="Institution"
                              onChange={(text) =>
                                patch({
                                  education: education.map((e, j) =>
                                    j === i ? { ...e, institution: text } : e,
                                  ),
                                })
                              }
                              className="min-w-0 text-[11px] font-bold"
                            />
                            <DateRange
                              start={entry.start_date}
                              end={entry.end_date}
                              onStart={(text) =>
                                patch({
                                  education: education.map((e, j) =>
                                    j === i ? { ...e, start_date: text } : e,
                                  ),
                                })
                              }
                              onEnd={(text) =>
                                patch({
                                  education: education.map((e, j) =>
                                    j === i ? { ...e, end_date: text } : e,
                                  ),
                                })
                              }
                            />
                            <InlineInput
                              value={entry.degree}
                              placeholder="Degree"
                              onChange={(text) =>
                                patch({
                                  education: education.map((e, j) =>
                                    j === i ? { ...e, degree: text } : e,
                                  ),
                                })
                              }
                              className="min-w-0 text-[#444]"
                            />
                            <InlineInput
                              value={entry.location}
                              placeholder="Location"
                              onChange={(text) =>
                                patch({
                                  education: education.map((e, j) =>
                                    j === i ? { ...e, location: text } : e,
                                  ),
                                })
                              }
                              autoSize
                              className="justify-self-end text-right"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </ResumeSectionEditor>
                )}

                {/* Certifications */}
                <ResumeSectionEditor
                  title="Certifications"
                  addLabel="Add certification"
                  onAdd={() =>
                    patch({ certifications: [...certifications, ""] })
                  }
                >
                  {certifications.length === 0 ? (
                    <p className="text-neutral-400">No certifications.</p>
                  ) : (
                    <div
                      className="flex flex-col pl-[5px]"
                      style={{ rowGap: "var(--li-gap)" }}
                    >
                      {certifications.map((cert, i) => (
                        <div
                          key={i}
                          className="group/cert flex items-center gap-[6px]"
                        >
                          <span className="text-neutral-500 select-none">
                            •
                          </span>
                          <InlineInput
                            value={cert}
                            placeholder="Certification name"
                            onChange={(text) =>
                              patch({
                                certifications: certifications.map((c, j) =>
                                  j === i ? text : c,
                                ),
                              })
                            }
                            className="w-full"
                          />
                          <button
                            type="button"
                            aria-label="Remove certification"
                            className="text-neutral-300 opacity-0 transition-opacity group-hover/cert:opacity-100 hover:text-red-500"
                            onClick={() =>
                              patch({
                                certifications: certifications.filter(
                                  (_, j) => j !== i,
                                ),
                              })
                            }
                          >
                            <X className="size-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </ResumeSectionEditor>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
