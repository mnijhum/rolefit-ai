import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "$0",
    status: "active" as const,
    description: "Default plan for all new users.",
    limits: ["3 tailorings / day", "3 PDF exports / day"],
  },
  {
    name: "Basic",
    price: "$9",
    status: "coming_soon" as const,
    description: "For an active job search.",
    limits: ["15 tailorings / day", "15 PDF exports / day"],
  },
  {
    name: "Pro",
    price: "$19",
    status: "coming_soon" as const,
    description: "For power users and career coaches.",
    limits: ["Higher limits", "Priority generation"],
  },
];

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Plan defaults and platform configuration.
        </p>
      </div>

      <Card className="rounded-2xl border-indigo-200 bg-indigo-50/40 shadow-sm">
        <CardContent className="p-4 text-sm text-indigo-900">
          Billing and plan management will be added later. Admins can override
          per-user limits from the Users page in the meantime.
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Plan defaults</CardTitle>
              <CardDescription>
                Read-only preview of intended tiers. Per-user overrides take
                precedence over these defaults.
              </CardDescription>
            </div>
            <Badge variant="secondary" className="rounded-full">
              Read only
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className="flex flex-col rounded-xl border bg-muted/20 p-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-semibold">{plan.name}</h3>
                  {plan.status === "coming_soon" ? (
                    <Badge variant="outline" className="rounded-full text-xs">
                      Coming soon
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="rounded-full text-xs">
                      Active
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  <span className="text-xl font-semibold text-foreground">
                    {plan.price}
                  </span>
                  /mo
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {plan.description}
                </p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.limits.map((limit) => (
                    <li
                      key={limit}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="size-3.5 shrink-0 text-primary" />
                      {limit}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
