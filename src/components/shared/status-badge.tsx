import { Badge, type BadgeProps } from "@/components/ui/badge";
import {
  INVOICE_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  PRIORITY_LABELS,
  SERVICE_REQUEST_STATUS_LABELS,
  USER_STATUS_LABELS,
  WORK_ORDER_STATUS_LABELS,
} from "@/lib/constants";
import type {
  InvoiceStatus,
  PaymentStatus,
  Priority,
  ServiceRequestStatus,
  UserRole,
  UserStatus,
  WorkOrderStatus,
} from "@/types/api";

type AnyStatus =
  | ServiceRequestStatus
  | WorkOrderStatus
  | InvoiceStatus
  | PaymentStatus
  | UserStatus;

const STATUS_VARIANTS: Record<string, BadgeProps["variant"]> = {
  PENDING: "warning",
  APPROVED: "default",
  ASSIGNED: "default",
  SCHEDULED: "warning",
  EN_ROUTE: "default",
  IN_PROGRESS: "default",
  COMPLETED: "success",
  PAID: "success",
  ACTIVE: "success",
  ISSUED: "warning",
  CANCELLED: "danger",
  REJECTED: "danger",
  FAILED: "danger",
  SUSPENDED: "danger",
};

const ALL_STATUS_LABELS: Record<string, string> = {
  ...SERVICE_REQUEST_STATUS_LABELS,
  ...WORK_ORDER_STATUS_LABELS,
  ...INVOICE_STATUS_LABELS,
  ...PAYMENT_STATUS_LABELS,
  ...USER_STATUS_LABELS,
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const variant = STATUS_VARIANTS[status] ?? "secondary";
  const label = ALL_STATUS_LABELS[status] ?? status;
  return <Badge variant={variant}>{label}</Badge>;
}

const PRIORITY_VARIANTS: Record<Priority, BadgeProps["variant"]> = {
  LOW: "secondary",
  MEDIUM: "default",
  HIGH: "warning",
  URGENT: "danger",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge variant={PRIORITY_VARIANTS[priority]}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  CUSTOMER: "Customer",
  TECHNICIAN: "Technician",
};

const ROLE_VARIANTS: Record<UserRole, BadgeProps["variant"]> = {
  ADMIN: "warning",
  CUSTOMER: "default",
  TECHNICIAN: "success",
};

export function RoleBadge({ role }: { role: UserRole }) {
  return <Badge variant={ROLE_VARIANTS[role]}>{ROLE_LABELS[role]}</Badge>;
}

export function AvailabilityBadge({ isAvailable }: { isAvailable: boolean }) {
  return (
    <Badge variant={isAvailable ? "success" : "secondary"}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? "bg-[#15803D]" : "bg-[#64748B]"
        }`}
      />
      {isAvailable ? "Available" : "Unavailable"}
    </Badge>
  );
}
