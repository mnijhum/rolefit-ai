import { redirect } from "next/navigation";

import { AdminUsersPanel } from "@/components/admin/admin-users-panel";
import { auth } from "@/auth";
import { getCurrentBackendUser } from "@/lib/current-user";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/login");

  const backendUser = await getCurrentBackendUser();
  if (!backendUser) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage user plans, limits, roles, and account status.
        </p>
      </div>

      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">All users</CardTitle>
          <CardDescription>
            Search, filter, and manage registered accounts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AdminUsersPanel currentAdminId={backendUser.id} />
        </CardContent>
      </Card>
    </div>
  );
}
