import { LoginCard } from "@/components/auth/google-sign-in-button";
import { LoginMarketingPanel } from "@/components/auth/login-marketing-panel";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const authError = Boolean(params.error);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[oklch(0.985_0.004_265)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,oklch(0.97_0.01_275)_0%,oklch(0.985_0.006_265)_45%,oklch(0.975_0.012_255)_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(to_right,oklch(0.5_0.02_265/0.04)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.5_0.02_265/0.04)_1px,transparent_1px)] bg-size-[3rem_3rem] opacity-[0.35] sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/4 hidden h-72 w-72 rounded-full bg-primary/10 blur-3xl lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-1/4 hidden h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl lg:block"
      />

      <div className="relative mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-8 px-6 py-10 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-16 xl:gap-24">
        <div className="hidden lg:block">
          <LoginMarketingPanel />
        </div>

        <div className="lg:hidden">
          <LoginMarketingPanel compact />
        </div>

        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <LoginCard authError={authError} />
        </div>
      </div>
    </div>
  );
}
