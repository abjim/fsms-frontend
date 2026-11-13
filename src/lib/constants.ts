import type {
  InvoiceStatus,
  PaymentStatus,
  Priority,
  ServiceRequestStatus,
  UserRole,
  UserStatus,
  WorkOrderStatus,
} from "@/types/api";

export const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://fsms-backend-beta.vercel.app";

export const ROLE_DASHBOARD_HOME: Record<UserRole, string> = {
  CUSTOMER: "/dashboard",
  TECHNICIAN: "/provider",
  ADMIN: "/admin",
};

export interface DemoAccountPreset {
  role: UserRole;
  title: string;
  subtitle: string;
  email: string;
  password: string;
}

export const DEMO_ACCOUNTS: DemoAccountPreset[] = [
  {
    role: "ADMIN",
    title: "Admin Dispatcher",
    subtitle: "Triage requests, assign technicians, invoice & audit logs",
    email: "admin@fsms.com",
    password: "Admin@1234",
  },
  {
    role: "CUSTOMER",
    title: "Customer Account",
    subtitle: "Submit service tickets, track technicians & pay invoices",
    email: "customer@fsms.com",
    password: "Customer@123",
  },
  {
    role: "TECHNICIAN",
    title: "Field Technician",
    subtitle: "Manage schedule, update job status & file service reports",
    email: "tech@fsms.com",
    password: "Tech@1234",
  },
];

export const LOCKED_DEMO_EMAILS = [
  "admin@fsms.com",
  "customer@fsms.com",
  "tech@fsms.com",
];

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  PENDING: "Pending Review",
  APPROVED: "Approved",
  ASSIGNED: "Assigned",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};

export const WORK_ORDER_STATUS_LABELS: Record<WorkOrderStatus, string> = {
  SCHEDULED: "Scheduled",
  EN_ROUTE: "En Route",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  ISSUED: "Issued",
  PAID: "Paid",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  COMPLETED: "Completed",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
};

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
};

export const WORK_WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
