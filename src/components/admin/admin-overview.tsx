"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowRight,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Clock,
  Users,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type {
  AdminDashboardStats,
  Invoice,
  ServiceRequest,
  WorkOrder,
} from "@/types/api";

const CHART_COLORS = ["#1D4ED8", "#D97706", "#15803D", "#64748B", "#DC2626"];

export function AdminOverview() {
  const statsQuery = useQuery({
    queryKey: ["admin-dashboard-stats"],
    queryFn: () => apiFetch<AdminDashboardStats>("/admin/dashboard-stats"),
  });

  const requestsQuery = useQuery({
    queryKey: ["admin-overview-requests"],
    queryFn: () => apiFetch<ServiceRequest[]>("/service-requests?limit=100"),
  });

  const workOrdersQuery = useQuery({
    queryKey: ["admin-overview-workorders"],
    queryFn: () => apiFetch<WorkOrder[]>("/work-orders?limit=100"),
  });

  const invoicesQuery = useQuery({
    queryKey: ["admin-overview-invoices"],
    queryFn: () => apiFetch<Invoice[]>("/invoices?limit=100"),
  });

  if (statsQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const stats = statsQuery.data?.data;
  const requests = requestsQuery.data?.data ?? [];
  const workOrders = workOrdersQuery.data?.data ?? [];
  const invoices = invoicesQuery.data?.data ?? [];

  const pipelineData = [
    {
      stage: "Pending",
      count: requests.filter((r) => r.status === "PENDING").length,
    },
    {
      stage: "Assigned",
      count: requests.filter((r) => r.status === "ASSIGNED").length,
    },
    {
      stage: "Scheduled",
      count: workOrders.filter((w) => w.status === "SCHEDULED").length,
    },
    {
      stage: "In Field",
      count: workOrders.filter(
        (w) => w.status === "EN_ROUTE" || w.status === "IN_PROGRESS",
      ).length,
    },
    {
      stage: "Completed",
      count: workOrders.filter((w) => w.status === "COMPLETED").length,
    },
  ];

  const categoryMap = new Map<string, number>();
  requests.forEach((req) => {
    const label = req.category?.name || "Other";
    categoryMap.set(label, (categoryMap.get(label) || 0) + 1);
  });
  const categoryChartData = Array.from(categoryMap.entries()).map(
    ([name, value]) => ({ name, value }),
  );

  const paidRevenue = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalAmount, 0);
  const outstandingRevenue = invoices
    .filter((i) => i.status === "ISSUED")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Command Center"
        description="Live operational overview across service intake, field dispatch capacity, revenue, and system audit logs."
        action={
          <Button asChild>
            <Link href="/admin/requests">
              Triage Requests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Collected Revenue"
          value={formatCurrency(stats?.totalRevenue ?? paidRevenue)}
          hint={`Outstanding: ${formatCurrency(outstandingRevenue)}`}
          icon={Banknote}
          tone="green"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pendingRequests ?? 0}
          hint={`${stats?.totalServiceRequests ?? 0} total tickets`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Active Work Orders"
          value={stats?.activeWorkOrders ?? 0}
          hint={`${stats?.completedWorkOrders ?? 0} completed`}
          icon={Wrench}
          tone="blue"
        />
        <StatCard
          title="Active Roster"
          value={`${stats?.totalTechnicians ?? 0} Techs`}
          hint={`${stats?.totalCustomers ?? 0} registered customers`}
          icon={Users}
          tone="slate"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Dispatch Pipeline Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pipelineData}
                  margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" />
                  <XAxis
                    dataKey="stage"
                    tick={{ fontSize: 12, fill: "#525E70" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#525E70" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E4E2DC",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Tickets / Orders"
                    fill="#1D4ED8"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={64}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Requests by Trade Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryChartData.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-sm text-[#525E70]">
                No service request category data yet.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {categoryChartData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid gap-2 text-xs">
                  {categoryChartData.map((item, idx) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2 text-[#334155]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              CHART_COLORS[idx % CHART_COLORS.length],
                          }}
                        />
                        {item.name}
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#1D4ED8]" />
            <CardTitle>Recent System Activity</CardTitle>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/reports">Full Audit Logs</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {(stats?.recentAuditLogs ?? []).length === 0 ? (
            <p className="text-sm text-[#525E70]">No audit entries logged yet.</p>
          ) : (
            <div className="divide-y divide-[#E4E2DC]">
              {stats?.recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#15803D] shrink-0" />
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#0F172A]">
                        {log.action}
                      </span>
                      <span className="mx-2 text-[#94A3B8]">·</span>
                      <span className="text-xs text-[#525E70]">
                        {log.entity} ({log.entityId.slice(0, 8)})
                      </span>
                      {log.user ? (
                        <span className="ml-2 text-xs text-[#64748B]">
                          by {log.user.name}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#64748B]">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="font-heading text-sm font-semibold text-[#0F172A]">
                Service Intake Queue
              </p>
              <p className="text-xs text-[#525E70]">
                Approve & dispatch technicians
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/requests">
                <ClipboardList className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="font-heading text-sm font-semibold text-[#0F172A]">
                Work Orders & Billing
              </p>
              <p className="text-xs text-[#525E70]">
                Generate invoices on completion
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/work-orders">
                <Wrench className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="font-heading text-sm font-semibold text-[#0F172A]">
                Users & Categories
              </p>
              <p className="text-xs text-[#525E70]">
                Roles, access & service trades
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/manage">
                <Users className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
