import {
  FileDown,
  Lock,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { RoleFitLogo } from "@/components/brand/rolefit-logo";

const features = [
  {
    icon: Sparkles,
    title: "AI-powered resume tailoring",
    description:
      "Align your real experience with each job description in minutes.",
  },
  {
    icon: PenLine,
    title: "Editable A4 resume preview",
    description:
      "Refine every section in a clean, print-ready layout before you apply.",
  },
  {
    icon: FileDown,
    title: "Private PDF export",
    description:
      "Download polished PDFs from secure storage — never a public bucket link.",
  },
  {
    icon: ShieldCheck,
    title: "Truthful, experience-based suggestions",
    description:
      "RoleFit rewrites what you already have — it never invents employers or roles.",
  },
] as const;

export function LoginMarketingPanel({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="space-y-3 text-center lg:hidden">
        <div className="flex justify-center">
          <RoleFitLogo size="md" priority />
        </div>
        <p className="text-sm text-muted-foreground">
          Tailor your resume to the role.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center px-2 py-8 lg:px-4 lg:py-16 xl:px-8">
      <RoleFitLogo size="lg" priority />

      <h1 className="mt-8 max-w-lg text-3xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-4xl xl:text-[2.75rem]">
        Tailor your resume to the role
      </h1>

      <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
        Upload your resume, paste a job description, and get a polished,
        truthful, ATS-friendly resume draft you can edit and export as PDF.
      </p>

      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground/90">
        Create focused, truthful, ATS-friendly resume drafts for every job
        description in minutes.
      </p>

      <ul className="mt-10 space-y-5">
        {features.map(({ icon: Icon, title, description }) => (
          <li key={title} className="flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-white/60 text-primary shadow-sm">
              <Icon className="size-[18px]" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-medium text-foreground">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex items-start gap-2.5 rounded-xl border border-border/60 bg-white/40 px-4 py-3.5 backdrop-blur-sm">
        <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your resume stays private and under your control.
        </p>
      </div>
    </div>
  );
}
