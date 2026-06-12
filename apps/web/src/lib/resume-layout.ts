import type { SpacingMode } from "@/types/resume";

/**
 * A4 geometry at 96 dpi, matching the PDF template
 * (apps/api/app/templates/resume_pdf.html — @page margin: 12mm).
 */
const PX_PER_MM = 96 / 25.4;

export const A4_WIDTH_PX = Math.round(210 * PX_PER_MM); // 794
export const A4_HEIGHT_PX = Math.round(297 * PX_PER_MM); // 1123
export const A4_MARGIN_PX = Math.round(12 * PX_PER_MM); // 45
export const A4_CONTENT_HEIGHT_PX = A4_HEIGHT_PX - 2 * A4_MARGIN_PX;

/**
 * Spacing presets applied as CSS variables in the preview.
 * Keep values in sync with the Jinja presets in resume_pdf.html.
 */
export const SPACING_PRESETS: Record<
  SpacingMode,
  {
    label: string;
    lh: string;
    sectionGap: string;
    entryGap: string;
    liGap: string;
    headerMb: string;
    titleMb: string;
  }
> = {
  compact: {
    label: "Compact",
    lh: "1.25",
    sectionGap: "8px",
    entryGap: "5px",
    liGap: "1px",
    headerMb: "8px",
    titleMb: "3px",
  },
  normal: {
    label: "Normal",
    lh: "1.32",
    sectionGap: "10px",
    entryGap: "7px",
    liGap: "2px",
    headerMb: "10px",
    titleMb: "4px",
  },
  relaxed: {
    label: "Relaxed",
    lh: "1.45",
    sectionGap: "14px",
    entryGap: "10px",
    liGap: "3px",
    headerMb: "14px",
    titleMb: "6px",
  },
};

export const SPACING_MODES: SpacingMode[] = ["compact", "normal", "relaxed"];

export const PAGE_MODE_LABELS: Record<
  import("@/types/resume").PageMode,
  string
> = {
  "one-page": "One page",
  "two-page": "Two pages",
  auto: "Auto",
};
