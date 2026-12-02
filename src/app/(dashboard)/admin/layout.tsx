import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchServerProfile } from "@/lib/auth-server";
import { ROLE_DASHBOARD_HOME } from "@/lib/constants";

async function AdminGuard({ children }: { children: ReactNode }) {
  const profile = await fetchServerProfile();
  if (!profile || profile.status !== "ACTIVE") {
    redirect("/login?redirect=/admin");
  }
  if (profile.role !== "ADMIN") {
    redirect(ROLE_DASHBOARD_HOME[profile.role]);
  }
  return (
    <DashboardShell
      role="ADMIN"
      userName={profile.name || "Admin"}
      userEmail={profile.email}
    >
      {children}
    </DashboardShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-6">
          <Skeleton className="h-12 w-full rounded-xl mb-6" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
