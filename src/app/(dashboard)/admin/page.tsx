import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Admin Command Center",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Overview"
        description="Monitor service requests, technician utilization, revenue metrics, and system audit logs."
      />
      <Card>
        <CardContent className="p-6 text-sm text-[#525E70]">
          Initializing admin command center...
        </CardContent>
      </Card>
    </div>
  );
}
