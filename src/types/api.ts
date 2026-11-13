export type UserRole = "CUSTOMER" | "TECHNICIAN" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type ServiceRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "ASSIGNED"
  | "CANCELLED"
  | "REJECTED";
export type WorkOrderStatus =
  | "SCHEDULED"
  | "EN_ROUTE"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";
export type InvoiceStatus = "ISSUED" | "PAID" | "CANCELLED";
export type PaymentProvider = "SSLCOMMERZ";
export type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: PaginationMeta;
  data: T;
}

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: ApiErrorDetail[];
}

export interface TechnicianAvailability {
  id: string;
  technicianId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TechnicianProfile {
  id: string;
  userId: string;
  bio: string | null;
  skills: string[];
  experienceYears: number;
  hourlyRate: number;
  city: string;
  serviceArea: string | null;
  avgRating: number;
  totalReviews: number;
  isAvailable: boolean;
  createdAt?: string;
  updatedAt?: string;
  user?: Pick<User, "id" | "name" | "email" | "phone" | "address">;
  availabilities?: TechnicianAvailability[];
  reviews?: Review[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  technicianProfile?: TechnicianProfile | null;
}

export interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  address: string | null;
  technicianProfile?: TechnicianProfile | null;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  isActive: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRequest {
  id: string;
  customerId: string;
  categoryId: string;
  title: string;
  description: string;
  priority: Priority;
  status: ServiceRequestStatus;
  address: string;
  city: string;
  preferredDate: string;
  preferredTime: string;
  contactPhone: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: Pick<User, "id" | "name" | "email" | "phone" | "address">;
  category?: Pick<ServiceCategory, "id" | "name" | "slug" | "icon">;
  workOrder?: WorkOrder | null;
}

export interface ServiceReport {
  id: string;
  workOrderId: string;
  technicianId: string;
  problemFound: string;
  workSummary: string;
  partsUsed: string | null;
  laborHours: number;
  customerSignatureUrl: string | null;
  createdAt: string;
  updatedAt: string;
  workOrder?: WorkOrder;
}

export interface Payment {
  id: string;
  invoiceId: string;
  customerId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  status: PaymentStatus;
  transactionId: string;
  gatewayResponse: string | null;
  createdAt: string;
  updatedAt: string;
  invoice?: Pick<Invoice, "id" | "invoiceNumber" | "totalAmount" | "status"> & {
    workOrder?: WorkOrder;
  };
  customer?: Pick<User, "id" | "name" | "email" | "phone">;
}

export interface Invoice {
  id: string;
  workOrderId: string;
  customerId: string;
  invoiceNumber: string;
  laborCost: number;
  partsCost: number;
  tax: number;
  totalAmount: number;
  status: InvoiceStatus;
  paidAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: Pick<User, "id" | "name" | "email" | "phone" | "address">;
  workOrder?: WorkOrder;
  payments?: Payment[];
}

export interface Review {
  id: string;
  workOrderId: string;
  customerId: string;
  technicianId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: Pick<User, "id" | "name">;
}

export interface WorkOrder {
  id: string;
  serviceRequestId: string;
  technicianId: string;
  assignedById: string;
  status: WorkOrderStatus;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  adminNotes: string | null;
  technicianNotes: string | null;
  completedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  serviceRequest?: ServiceRequest;
  technician?: TechnicianProfile;
  serviceReport?: ServiceReport | null;
  invoice?: Invoice | null;
  review?: Review | null;
}

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entity: string;
  entityId: string;
  details: string | null;
  createdAt: string;
  user?: Pick<User, "id" | "name" | "email" | "role"> | null;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalTechnicians: number;
  totalServiceRequests: number;
  pendingRequests: number;
  activeWorkOrders: number;
  completedWorkOrders: number;
  totalRevenue: number;
  recentAuditLogs: AuditLog[];
}

export interface PaymentInitiateResult {
  paymentId: string;
  transactionId: string;
  gatewayUrl: string;
  sessionKey?: string;
}
