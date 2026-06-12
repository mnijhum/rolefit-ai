import Link from "next/link";
import { ShieldOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AdminForbiddenCard() {
  return (
    <Card className="rounded-2xl border-red-200 bg-red-50/60 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-red-900">
          <ShieldOff className="size-4" />
          Access denied
        </CardTitle>
        <CardDescription className="text-red-800">
          You do not have permission to view admin data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function AdminUnavailableCard() {
  return (
    <Card className="rounded-2xl border-amber-200 bg-amber-50/60 shadow-sm">
      <CardContent className="p-4 text-sm text-amber-800">
        Could not reach the backend API. Start it with{" "}
        <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
          uvicorn app.main:app --reload
        </code>{" "}
        in <code className="font-mono text-xs">apps/api</code>.
      </CardContent>
    </Card>
  );
}
