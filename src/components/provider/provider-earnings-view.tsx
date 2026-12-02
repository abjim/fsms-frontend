"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Banknote, CheckCircle2, Clock, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { useAuthUser } from "@/hooks/use-auth-user";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Review, WorkOrder } from "@/types/api";

export function ProviderEarningsView() {
  const { data: user, isLoading: userLoading } = useAuthUser();
  const techId = user?.technicianProfile?.id;
  const hourlyRate = user?.technicianProfile?.hourlyRate ?? 0;

  const ordersQuery = useQuery({
    queryKey: ["provider-earnings-orders"],
    queryFn: () =>
      apiFetch<WorkOrder[]>("/work-orders/my-assigned?limit=100"),
  });

  const reviewsQuery = useQuery({
    queryKey: ["provider-reviews", techId],
    queryFn: () =>
      apiFetch<Review[]>(`/reviews/technician/${techId}?limit=10`),
    enabled: Boolean(techId),
  });

  if (userLoading || ordersQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  const orders = ordersQuery.data?.data ?? [];
  const completedOrders = orders.filter((o) => o.status === "COMPLETED");

  const totalHours = completedOrders.reduce(
    (sum, o) => sum + Number(o.serviceReport?.laborHours ?? 0),
    0,
  );

  const getOrderEarned = (o: WorkOrder): number => {
    if (typeof o.invoice?.laborCost === "number") {
      return o.invoice.laborCost;
    }
    const hrs = Number(o.serviceReport?.laborHours ?? 0);
    if (hrs > 0 && hourlyRate > 0) {
      return hrs * hourlyRate;
    }
    if (typeof o.invoice?.totalAmount === "number") {
      return o.invoice.totalAmount;
    }
    return 0;
  };

  const totalEarnings = completedOrders.reduce(
    (sum, o) => sum + getOrderEarned(o),
    0,
  );

  const chartData = completedOrders.slice(0, 8).map((o) => {
    const hours = Number(o.serviceReport?.laborHours ?? 1);
    const earned = getOrderEarned(o);
    return {
      label: formatDate(o.completedAt || o.scheduledDate),
      earnings: earned,
      hours,
    };
  });

  const reviews = reviewsQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings & Performance"
        description="Track completed labor hours, estimated and invoiced earnings, and verified customer ratings."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Labor Earnings"
          value={formatCurrency(totalEarnings)}
          hint="From completed work orders"
          icon={Banknote}
          tone="green"
        />
        <StatCard
          title="Completed Jobs"
          value={completedOrders.length}
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          title="Billable Hours"
          value={`${totalHours.toFixed(1)} hrs`}
          hint={`Rate: ${formatCurrency(hourlyRate)}/hr`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Average Rating"
          value={`${(user?.technicianProfile?.avgRating ?? 0).toFixed(1)} / 5`}
          hint={`${user?.technicianProfile?.totalReviews ?? 0} customer reviews`}
          icon={Star}
          tone="slate"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Completed Visit Earnings (BDT)</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <EmptyState
                title="No completed job earnings yet"
                description="Complete assigned work orders and file service reports to track earnings here."
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: "#525E70" }}
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#525E70" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "#E4E2DC",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="earnings"
                      name="Earnings (BDT)"
                      fill="#1D4ED8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={72}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Recent Customer Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            {reviews.length === 0 ? (
              <p className="text-sm text-[#525E70]">
                No customer reviews have been submitted yet.
              </p>
            ) : (
              <div className="divide-y divide-[#E4E2DC]">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F172A]">
                        {rev.customer?.name || "Customer"}
                      </span>
                      <span className="text-[#64748B]">
                        {formatDate(rev.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating
                              ? "fill-[#F59E0B] text-[#F59E0B]"
                              : "text-[#CBD5E1]"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.comment ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {rev.comment}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
