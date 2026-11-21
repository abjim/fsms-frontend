"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/shared/category-icon";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { RoleBadge, StatusBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { categorySchema } from "@/lib/validations";
import { formatDate } from "@/lib/utils";
import type { ServiceCategory, User, UserRole, UserStatus } from "@/types/api";

type CategoryValues = z.infer<typeof categorySchema>;

export function AdminManageView() {
  const queryClient = useQueryClient();
  const { page, getParam, setParams } = useUrlFilters();

  const tab = getParam("tab", "users");
  const q = getParam("q");
  const role = getParam("role", "ALL");
  const userStatus = getParam("status", "ALL");

  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<ServiceCategory | null>(null);

  const userQueryParams = new URLSearchParams();
  userQueryParams.set("page", String(page));
  userQueryParams.set("limit", "10");
  if (q) userQueryParams.set("q", q);
  if (role !== "ALL") userQueryParams.set("role", role);
  if (userStatus !== "ALL") userQueryParams.set("status", userStatus);

  const usersQuery = useQuery({
    queryKey: ["admin-users", userQueryParams.toString()],
    queryFn: () =>
      apiFetch<User[]>(`/admin/users?${userQueryParams.toString()}`),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<ServiceCategory[]>("/categories"),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, nextRole }: { id: string; nextRole: UserRole }) =>
      apiFetch<User>(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: { role: nextRole },
      }),
    onSuccess: () => {
      toast.success("User role updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update user role",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: UserStatus }) =>
      apiFetch<User>(`/admin/users/${id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      }),
    onSuccess: () => {
      toast.success("User status updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update user status",
      );
    },
  });

  const catForm = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", icon: "wrench" },
  });

  const saveCategoryMutation = useMutation({
    mutationFn: (values: CategoryValues) => {
      if (editingCat) {
        return apiFetch<ServiceCategory>(`/categories/${editingCat.id}`, {
          method: "PATCH",
          body: values,
        });
      }
      return apiFetch<ServiceCategory>("/categories", {
        method: "POST",
        body: values,
      });
    },
    onSuccess: () => {
      toast.success(
        editingCat ? "Service category updated" : "Service category created",
      );
      setCatDialogOpen(false);
      setEditingCat(null);
      catForm.reset();
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to save category",
      );
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ message: string }>(`/categories/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      toast.success("Category archived");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to delete category",
      );
    },
  });

  const userColumns: DataTableColumn<User>[] = [
    {
      key: "user",
      header: "Account",
      cell: (row) => (
        <div>
          <p className="font-medium text-[#0F172A]">{row.name}</p>
          <p className="font-mono text-xs text-[#64748B]">{row.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (row) => <RoleBadge role={row.role} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "created",
      header: "Joined",
      cell: (row) => (
        <span className="text-xs text-[#64748B]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "controls",
      header: "Manage",
      className: "text-right",
      cell: (row) => {
        const isPrimaryDemoAdmin = row.email.toLowerCase() === "admin@fsms.com";
        if (isPrimaryDemoAdmin) {
          return (
            <span className="text-xs text-[#64748B]">Primary Demo Admin</span>
          );
        }
        return (
          <div className="flex items-center justify-end gap-2">
            <select
              aria-label={`Change role for ${row.name}`}
              value={row.role}
              disabled={roleMutation.isPending}
              onChange={(e) =>
                roleMutation.mutate({
                  id: row.id,
                  nextRole: e.target.value as UserRole,
                })
              }
              className="h-8 rounded-md border border-[#D6D3CB] bg-white px-2 text-xs"
            >
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="TECHNICIAN">TECHNICIAN</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <Button
              type="button"
              size="sm"
              variant={row.status === "ACTIVE" ? "outline" : "default"}
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  id: row.id,
                  nextStatus:
                    row.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                })
              }
            >
              {row.status === "ACTIVE" ? "Suspend" : "Activate"}
            </Button>
          </div>
        );
      },
    },
  ];

  const categoryColumns: DataTableColumn<ServiceCategory>[] = [
    {
      key: "name",
      header: "Category",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <CategoryIcon icon={row.icon} className="h-4 w-4" />
          </span>
          <div>
            <p className="font-medium text-[#0F172A]">{row.name}</p>
            <p className="font-mono text-[11px] text-[#64748B]">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (row) => (
        <span className="text-xs text-[#475569] line-clamp-2 max-w-md">
          {row.description || "No description"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingCat(row);
              catForm.reset({
                name: row.name,
                description: row.description ?? "",
                icon: row.icon ?? "wrench",
              });
              setCatDialogOpen(true);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={deleteCategoryMutation.isPending}
            onClick={() => deleteCategoryMutation.mutate(row.id)}
            className="text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Service Categories"
        description="Manage platform accounts, role assignments, suspension controls, and active maintenance categories."
      />

      <Tabs
        value={tab}
        onValueChange={(nextTab) => setParams({ tab: nextTab, page: 1 })}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="categories">Service Categories</TabsTrigger>
          </TabsList>

          {tab === "categories" ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingCat(null);
                catForm.reset({ name: "", description: "", icon: "wrench" });
                setCatDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          ) : null}
        </div>

        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-4">
            <SearchInput
              value={q}
              onChange={(val) => setParams({ q: val || null })}
              placeholder="Search name, email or phone..."
              aria-label="Search users"
              className="sm:col-span-2"
            />
            <Select
              value={role}
              onValueChange={(val) => setParams({ role: val })}
            >
              <SelectTrigger aria-label="Filter role">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                <SelectItem value="CUSTOMER">Customer</SelectItem>
                <SelectItem value="TECHNICIAN">Technician</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={userStatus}
              onValueChange={(val) => setParams({ status: val })}
            >
              <SelectTrigger aria-label="Filter user status">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DataTable
            columns={userColumns}
            data={usersQuery.data?.data ?? []}
            rowKey={(row) => row.id}
            isLoading={usersQuery.isLoading}
            meta={usersQuery.data?.meta}
            onPageChange={(nextPage) => setParams({ page: nextPage })}
            emptyTitle="No matching accounts"
            emptyDescription="Adjust your search or role filters to find accounts."
          />
        </TabsContent>

        <TabsContent value="categories">
          <DataTable
            columns={categoryColumns}
            data={categoriesQuery.data?.data ?? []}
            rowKey={(row) => row.id}
            isLoading={categoriesQuery.isLoading}
            emptyTitle="No active categories"
            emptyDescription="Create a service category to organize incoming maintenance requests."
          />
        </TabsContent>
      </Tabs>

      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCat ? "Edit Category" : "New Service Category"}
            </DialogTitle>
            <DialogDescription>
              Define the service trade name, description, and icon identifier.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={catForm.handleSubmit((vals) =>
              saveCategoryMutation.mutate(vals),
            )}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                placeholder="e.g. Solar and Inverter Service"
                {...catForm.register("name")}
              />
              {catForm.formState.errors.name ? (
                <p className="text-xs text-[#DC2626]">
                  {catForm.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-icon">Icon Key</Label>
              <select
                id="cat-icon"
                className="h-10 w-full rounded-lg border border-[#D6D3CB] bg-white px-3 text-sm"
                {...catForm.register("icon")}
              >
                <option value="snowflake">snowflake (HVAC)</option>
                <option value="zap">zap (Electrical)</option>
                <option value="droplet">droplet (Plumbing)</option>
                <option value="tool">tool (Appliances)</option>
                <option value="shield">shield (Safety / Inspection)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                {...catForm.register("description")}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCatDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveCategoryMutation.isPending}>
                {saveCategoryMutation.isPending ? "Saving..." : "Save Category"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
