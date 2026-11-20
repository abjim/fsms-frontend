"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Ban,
  ClipboardList,
  Clock,
  Eye,
  Pencil,
  PlusCircle,
  Receipt,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatCard } from "@/components/shared/stat-card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { updateServiceRequestSchema } from "@/lib/validations";
import { formatDate } from "@/lib/utils";
import type { Invoice, ServiceCategory, ServiceRequest } from "@/types/api";

type EditValues = z.infer<typeof updateServiceRequestSchema>;

export function CustomerRequestsView() {
  const queryClient = useQueryClient();
  const { page, getParam, setParams, resetParams } = useUrlFilters();

  const q = getParam("q");
  const status = getParam("status", "ALL");
  const priority = getParam("priority", "ALL");
  const categoryId = getParam("categoryId", "ALL");
  const sortOrder = getParam("sortOrder", "desc");

  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(
    null,
  );
  const [confirmCancel, setConfirmCancel] = useState<ServiceRequest | null>(
    null,
  );
  const [confirmDelete, setConfirmDelete] = useState<ServiceRequest | null>(
    null,
  );

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "8");
  queryParams.set("sortBy", "createdAt");
  queryParams.set("sortOrder", sortOrder);
  if (q) queryParams.set("q", q);
  if (status !== "ALL") queryParams.set("status", status);
  if (priority !== "ALL") queryParams.set("priority", priority);
  if (categoryId !== "ALL") queryParams.set("categoryId", categoryId);

  const requestsQuery = useQuery({
    queryKey: ["customer-requests", queryParams.toString()],
    queryFn: () =>
      apiFetch<ServiceRequest[]>(
        `/service-requests?${queryParams.toString()}`,
      ),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<ServiceCategory[]>("/categories"),
  });

  const allStatsQuery = useQuery({
    queryKey: ["customer-requests-summary"],
    queryFn: () => apiFetch<ServiceRequest[]>("/service-requests?limit=100"),
  });

  const invoicesQuery = useQuery({
    queryKey: ["customer-invoices-summary"],
    queryFn: () => apiFetch<Invoice[]>("/invoices?limit=100"),
  });

  const editForm = useForm<EditValues>({
    resolver: zodResolver(updateServiceRequestSchema),
  });

  const openEdit = (item: ServiceRequest) => {
    setEditingRequest(item);
    editForm.reset({
      title: item.title,
      description: item.description,
      priority: item.priority,
      address: item.address,
      city: item.city,
      preferredDate: item.preferredDate.slice(0, 10),
      preferredTime: item.preferredTime,
      contactPhone: item.contactPhone,
    });
  };

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: EditValues }) =>
      apiFetch<ServiceRequest>(`/service-requests/${id}`, {
        method: "PATCH",
        body: values,
      }),
    onSuccess: () => {
      toast.success("Service request updated");
      setEditingRequest(null);
      queryClient.invalidateQueries({ queryKey: ["customer-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["customer-requests-summary"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to update request",
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<ServiceRequest>(`/service-requests/${id}/cancel`, {
        method: "POST",
      }),
    onSuccess: () => {
      toast.success("Service request cancelled");
      setConfirmCancel(null);
      queryClient.invalidateQueries({ queryKey: ["customer-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["customer-requests-summary"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to cancel request",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<ServiceRequest>(`/service-requests/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Service request removed");
      setConfirmDelete(null);
      queryClient.invalidateQueries({ queryKey: ["customer-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["customer-requests-summary"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to delete request",
      );
    },
  });

  const allRequests = allStatsQuery.data?.data ?? [];
  const pendingCount = allRequests.filter((r) => r.status === "PENDING").length;
  const assignedCount = allRequests.filter(
    (r) => r.status === "ASSIGNED",
  ).length;
  const unpaidInvoices = (invoicesQuery.data?.data ?? []).filter(
    (inv) => inv.status === "ISSUED",
  ).length;

  const columns: DataTableColumn<ServiceRequest>[] = [
    {
      key: "title",
      header: "Service Request",
      cell: (row) => (
        <div className="space-y-0.5 max-w-[260px]">
          <Link
            href={`/dashboard/requests/${row.id}`}
            className="font-medium text-[#0F172A] hover:text-[#1D4ED8] hover:underline line-clamp-1"
          >
            {row.title}
          </Link>
          <p className="text-xs text-[#64748B]">
            {row.category?.name || "General"} · {row.city}
          </p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      cell: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: "schedule",
      header: "Preferred Visit",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-[#0F172A]">
            {formatDate(row.preferredDate)}
          </p>
          <p className="font-mono text-[#64748B] tabular-nums">
            {row.preferredTime}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <div className="space-y-1">
          <StatusBadge status={row.status} />
          {row.workOrder ? (
            <p className="text-[11px] text-[#525E70]">
              Tech: {row.workOrder.technician?.user?.name || "Assigned"}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => {
        const canEdit = row.status === "PENDING";
        const canCancel =
          row.status === "PENDING" || row.status === "APPROVED";
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/requests/${row.id}`}>
                <Eye className="h-3.5 w-3.5" />
                View
              </Link>
            </Button>
            {canEdit ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Edit request"
                onClick={() => openEdit(row)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            ) : null}
            {canCancel ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Cancel request"
                onClick={() => setConfirmCancel(row)}
                className="text-[#D97706] hover:bg-[#FFFBEB]"
              >
                <Ban className="h-3.5 w-3.5" />
              </Button>
            ) : null}
            {row.status !== "ASSIGNED" ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Delete request"
                onClick={() => setConfirmDelete(row)}
                className="text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Service Requests"
        description="Track submitted maintenance requests, inspect live work-order progress, and manage pending visits."
        action={
          <Button asChild>
            <Link href="/dashboard/requests/new">
              <PlusCircle className="h-4 w-4" />
              New Service Request
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Requests"
          value={allStatsQuery.data?.meta?.total ?? allRequests.length}
          icon={ClipboardList}
          tone="blue"
        />
        <StatCard
          title="Pending Review"
          value={pendingCount}
          hint="Editable before assignment"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Dispatched Jobs"
          value={assignedCount}
          hint="Technician scheduled"
          icon={Wrench}
          tone="green"
        />
        <StatCard
          title="Unpaid Invoices"
          value={unpaidInvoices}
          hint="Ready for SSLCommerz"
          icon={Receipt}
          tone="slate"
        />
      </div>

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          value={q}
          onChange={(val) => setParams({ q: val || null })}
          placeholder="Search title, address, city..."
          aria-label="Search service requests"
          className="lg:col-span-2"
        />

        <Select
          value={status}
          onValueChange={(val) => setParams({ status: val })}
        >
          <SelectTrigger aria-label="Filter by status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="ASSIGNED">Assigned</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(val) => setParams({ priority: val })}
        >
          <SelectTrigger aria-label="Filter by priority">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={categoryId}
          onValueChange={(val) => setParams({ categoryId: val })}
        >
          <SelectTrigger aria-label="Filter by category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {(categoriesQuery.data?.data ?? []).map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={requestsQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={requestsQuery.isLoading}
        meta={requestsQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No service requests match these filters"
        emptyDescription="Submit a new service request or reset active filters to view all tickets."
        emptyAction={
          <div className="flex flex-wrap justify-center gap-2">
            {(q || status !== "ALL" || priority !== "ALL" || categoryId !== "ALL") ? (
              <Button type="button" variant="outline" onClick={resetParams}>
                Clear Filters
              </Button>
            ) : null}
            <Button asChild>
              <Link href="/dashboard/requests/new">Create Request</Link>
            </Button>
          </div>
        }
      />

      <Dialog
        open={Boolean(editingRequest)}
        onOpenChange={(open) => !open && setEditingRequest(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pending Request</DialogTitle>
            <DialogDescription>
              Update service details before a dispatcher assigns a technician.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit((values) => {
              if (!editingRequest) return;
              updateMutation.mutate({ id: editingRequest.id, values });
            })}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input id="edit-title" {...editForm.register("title")} />
              {editForm.formState.errors.title ? (
                <p className="text-xs text-[#DC2626]">
                  {editForm.formState.errors.title.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-desc">Description</Label>
              <Textarea
                id="edit-desc"
                rows={3}
                {...editForm.register("description")}
              />
              {editForm.formState.errors.description ? (
                <p className="text-xs text-[#DC2626]">
                  {editForm.formState.errors.description.message}
                </p>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-priority">Priority</Label>
                <select
                  id="edit-priority"
                  className="h-10 w-full rounded-lg border border-[#D6D3CB] bg-white px-3 text-sm"
                  {...editForm.register("priority")}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-phone">Contact Phone</Label>
                <Input
                  id="edit-phone"
                  {...editForm.register("contactPhone")}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-city">City</Label>
                <Input id="edit-city" {...editForm.register("city")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-address">Address</Label>
                <Input id="edit-address" {...editForm.register("address")} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-date">Preferred Date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  {...editForm.register("preferredDate")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-time">Preferred Time</Label>
                <Input
                  id="edit-time"
                  placeholder="10:00"
                  {...editForm.register("preferredTime")}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingRequest(null)}
              >
                Close
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(confirmCancel)}
        onOpenChange={(open) => !open && setConfirmCancel(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Service Request?</DialogTitle>
            <DialogDescription>
              This marks &ldquo;{confirmCancel?.title}&rdquo; as cancelled so no
              technician will be dispatched.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmCancel(null)}
            >
              Keep Request
            </Button>
            <Button
              type="button"
              variant="amber"
              disabled={cancelMutation.isPending}
              onClick={() =>
                confirmCancel && cancelMutation.mutate(confirmCancel.id)
              }
            >
              {cancelMutation.isPending ? "Cancelling..." : "Confirm Cancel"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(confirmDelete)}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Service Request?</DialogTitle>
            <DialogDescription>
              Soft-deleting &ldquo;{confirmDelete?.title}&rdquo; hides it from
              your active list while preserving audit history.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(null)}
            >
              Keep
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() =>
                confirmDelete && deleteMutation.mutate(confirmDelete.id)
              }
            >
              {deleteMutation.isPending ? "Removing..." : "Remove Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
