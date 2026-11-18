import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getServerSession } from "@/lib/auth-server";
import { ROLE_DASHBOARD_HOME } from "@/lib/constants";

async function TechnicianGuard({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?redirect=/provider");
  }
  if (session.role !== "TECHNICIAN") {
    redirect(ROLE_DASHBOARD_HOME[session.role]);
  }
  return (
    <DashboardShell
      role="TECHNICIAN"
      userName={session.name || "Technician"}
      userEmail={session.email}
    >
      {children}
    </DashboardShell>
  );
}

export default function ProviderLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-6">
          <Skeleton className="h-12 w-full rounded-xl mb-6" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <TechnicianGuard>{children}</TechnicianGuard>
    </Suspense>
  );
}
