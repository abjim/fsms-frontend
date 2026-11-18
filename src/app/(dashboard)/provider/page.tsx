import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Technician Portal",
};

export default function ProviderDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Work Orders"
        description="Manage daily field dispatches, update visit progress, and submit completion reports."
      />
      <Card>
        <CardContent className="p-6 text-sm text-[#525E70]">
          Initializing technician work order queue...
        </CardContent>
      </Card>
    </div>
  );
}
