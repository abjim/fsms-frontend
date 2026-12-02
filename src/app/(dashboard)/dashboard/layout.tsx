import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchServerProfile } from "@/lib/auth-server";
import { ROLE_DASHBOARD_HOME } from "@/lib/constants";

async function CustomerGuard({ children }: { children: ReactNode }) {
  const profile = await fetchServerProfile();
  if (!profile || profile.status !== "ACTIVE") {
    redirect("/login?redirect=/dashboard");
  }
  if (profile.role !== "CUSTOMER") {
    redirect(ROLE_DASHBOARD_HOME[profile.role]);
  }
  return (
    <DashboardShell
      role="CUSTOMER"
      userName={profile.name || "Customer"}
      userEmail={profile.email}
    >
      {children}
    </DashboardShell>
  );
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-6">
          <Skeleton className="h-12 w-full rounded-xl mb-6" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <CustomerGuard>{children}</CustomerGuard>
    </Suspense>
  );
}
