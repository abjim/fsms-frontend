import { z } from "zod";

const timePattern = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().optional(),
    address: z.string().optional(),
    role: z.enum(["CUSTOMER", "TECHNICIAN"]),
    city: z.string().optional(),
    serviceArea: z.string().optional(),
    bio: z.string().optional(),
    skillsText: z.string().optional(),
    experienceYears: z.coerce.number().min(0).max(60).optional(),
    hourlyRate: z.coerce.number().min(0).max(50000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "TECHNICIAN" && (!data.city || data.city.trim().length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "City is required for technician accounts",
        path: ["city"],
      });
    }
  });

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  skillsText: z.string().optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  hourlyRate: z.coerce.number().min(0).max(50000).optional(),
  city: z.string().optional(),
  serviceArea: z.string().optional(),
});

export const createServiceRequestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z
    .string()
    .min(10, "Please describe the problem in at least 10 characters"),
  categoryId: z.string().min(1, "Please select a service category"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  address: z.string().min(4, "Service address is required"),
  city: z.string().min(2, "City is required"),
  preferredDate: z.string().min(1, "Preferred date is required"),
  preferredTime: z
    .string()
    .regex(timePattern, "Please enter time in HH:mm format"),
  contactPhone: z.string().min(6, "Contact phone is required"),
});

export const updateServiceRequestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  address: z.string().min(4, "Address is required"),
  city: z.string().min(2, "City is required"),
  preferredDate: z.string().min(1, "Preferred date is required"),
  preferredTime: z
    .string()
    .regex(timePattern, "Please enter time in HH:mm format"),
  contactPhone: z.string().min(6, "Contact phone is required"),
});

export const assignWorkOrderSchema = z
  .object({
    serviceRequestId: z.string().min(1, "Service request is required"),
    technicianId: z.string().min(1, "Please choose a technician"),
    scheduledDate: z.string().min(1, "Scheduled date is required"),
    startTime: z.string().regex(timePattern, "Format must be HH:mm"),
    endTime: z.string().regex(timePattern, "Format must be HH:mm"),
    adminNotes: z.string().optional(),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export const submitServiceReportSchema = z.object({
  workOrderId: z.string().min(1),
  problemFound: z
    .string()
    .min(5, "Problem findings must be at least 5 characters"),
  workSummary: z
    .string()
    .min(10, "Work summary must be at least 10 characters"),
  partsUsed: z.string().optional(),
  laborHours: z.coerce
    .number()
    .min(0.5, "Minimum billable labor is 0.5 hours")
    .max(100),
  customerSignatureUrl: z.string().optional(),
});

export const generateInvoiceSchema = z.object({
  workOrderId: z.string().min(1),
  laborCost: z.coerce.number().min(0, "Labor cost cannot be negative"),
  partsCost: z.coerce.number().min(0, "Parts cost cannot be negative"),
  tax: z.coerce.number().min(0, "Tax cannot be negative"),
});

export const createReviewSchema = z.object({
  workOrderId: z.string().min(1),
  rating: z.coerce.number().min(1, "Select a rating").max(5),
  comment: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export const availabilitySlotSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  enabled: z.boolean(),
  startTime: z.string().regex(timePattern, "Format HH:mm"),
  endTime: z.string().regex(timePattern, "Format HH:mm"),
});

export const contactSupportSchema = z.object({
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Valid email address is required"),
  subject: z.string().min(4, "Subject is required"),
  city: z.string().min(2, "City or area is required"),
  message: z.string().min(15, "Please describe your inquiry in detail"),
});
