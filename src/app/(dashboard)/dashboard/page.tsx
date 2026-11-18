import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="My Service Requests"
        description="Track submitted tickets, monitor assigned technicians, and manage pending requests."
      />
      <Card>
        <CardContent className="p-6 text-sm text-[#525E70]">
          Initializing customer service request workspace...
        </CardContent>
      </Card>
    </div>
  );
}
