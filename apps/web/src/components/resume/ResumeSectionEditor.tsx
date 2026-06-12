"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ResumeSectionEditor({
  title,
  onAdd,
  addLabel,
  children,
}: {
  title: string;
  onAdd?: () => void;
  addLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="group/section">
      <div
        className="relative border-b border-[#ccc] pb-[2px]"
        style={{ marginBottom: "var(--title-mb)" }}
      >
        <h3 className="text-[12px] font-bold tracking-[1.1px] text-[#222] uppercase">
          {title}
        </h3>
        {onAdd && (
          <Button
            variant="ghost"
            size="xs"
            className="pointer-events-none absolute right-0 -top-0.5 z-10 h-5 rounded-md border bg-white text-muted-foreground opacity-0 shadow-xs transition-opacity group-hover/section:pointer-events-auto group-hover/section:opacity-100"
            onClick={onAdd}
          >
            <Plus data-icon="inline-start" />
            {addLabel ?? "Add"}
          </Button>
        )}
      </div>
      <div>{children}</div>
    </section>
  );
}
