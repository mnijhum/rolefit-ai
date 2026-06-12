import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  Layers,
  PenLine,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RoleFitLogo } from "@/components/brand/rolefit-logo";
import { HeroWorkflow } from "@/components/marketing/hero-workflow";

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <RoleFitLogo size="md" priority />
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a
            href="#how-it-works"
            className="transition-colors hover:text-foreground"
          >
            How it works
          </a>
          <a
            href="#features"
            className="transition-colors hover:text-foreground"
          >
            Features
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/new">
              Start tailoring
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.94_0.04_275/.8),transparent)]"
      />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 pb-16 text-center sm:pt-32">
        <Badge
          variant="secondary"
          className="mb-6 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground"
        >
          <Sparkles className="size-3 text-indigo-500" />
          AI-powered resume tailoring
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Tailor your resume to the role
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Upload your resume, paste a job description, and RoleFit creates a
          polished, truthful, ATS-friendly resume draft you can edit and
          export as PDF.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="h-11 px-6 text-[15px]" asChild>
            <Link href="/dashboard/new">
              Start tailoring
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-11 px-6 text-[15px]"
            asChild
          >
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>
        <HeroWorkflow />
      </div>
    </section>
  );
}

const steps = [
  {
    icon: Upload,
    title: "Upload your resume",
    description:
      "Bring your existing resume as a PDF or DOCX. We extract and structure your experience automatically.",
  },
  {
    icon: Sparkles,
    title: "Paste the job description",
    description:
      "Our AI analyzes the role and rewrites your resume to highlight what matters — truthfully, with no fabrication.",
  },
  {
    icon: Download,
    title: "Edit and export",
    description:
      "Fine-tune the draft in a live A4 preview, then export a clean, ATS-friendly PDF ready to send.",
  },
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="border-t bg-muted/30">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <p className="mt-4 text-muted-foreground">
            Three steps from generic resume to role-specific draft.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <Card key={step.title} className="rounded-2xl shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <step.icon className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  {
    icon: Target,
    title: "ATS-friendly output",
    description:
      "Clean structure and wording that passes applicant tracking systems without tricks.",
  },
  {
    icon: ShieldCheck,
    title: "Truthful by design",
    description:
      "The AI reframes your real experience for the role. It never invents skills or jobs.",
  },
  {
    icon: PenLine,
    title: "Live A4 editor",
    description:
      "Edit every line in a pixel-accurate A4 preview, exactly as it will print.",
  },
  {
    icon: Download,
    title: "One-click PDF export",
    description:
      "Export a polished, recruiter-ready PDF the moment you are happy with the draft.",
  },
  {
    icon: Layers,
    title: "A version per job",
    description:
      "Keep a tailored version for every application, organized in one place.",
  },
  {
    icon: FileText,
    title: "Your resume, structured",
    description:
      "We parse your resume into clean sections you can reuse across versions.",
  },
];

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight">
          Everything you need to apply with confidence
        </h2>
        <p className="mt-4 text-muted-foreground">
          Focused tools for tailoring — nothing you don&apos;t need.
        </p>
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} className="rounded-2xl shadow-sm">
            <CardContent className="p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground sm:px-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,oklch(0.5_0.13_275/.5),transparent)]"
        />
        <div className="relative">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Your next application deserves a tailored resume
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/70">
            Stop sending the same resume everywhere. Tailor it to the role in
            minutes, not hours.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-8 h-11 px-6 text-[15px]"
            asChild
          >
            <Link href="/dashboard/new">
              Start tailoring
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row">
        <RoleFitLogo size="sm" />
        <p>
          © {new Date().getFullYear()} RoleFit. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
