import "server-only";
import type { UserRole } from "@/types/api";

export const BACKEND_BASE_URL =
  process.env.BACKEND_API_URL || "https://fsms-backend-beta.vercel.app";

export interface ServerDemoCredentials {
  email: string;
  password: string;
}

export function getServerDemoCredentials(role: UserRole): ServerDemoCredentials {
  switch (role) {
    case "ADMIN":
      return {
        email: process.env.DEMO_ADMIN_EMAIL || "admin@fsms.com",
        password: process.env.DEMO_ADMIN_PASSWORD || "Admin@1234",
      };
    case "CUSTOMER":
      return {
        email: process.env.DEMO_CUSTOMER_EMAIL || "customer@fsms.com",
        password: process.env.DEMO_CUSTOMER_PASSWORD || "Customer@123",
      };
    case "TECHNICIAN":
      return {
        email: process.env.DEMO_TECH_EMAIL || "tech@fsms.com",
        password: process.env.DEMO_TECH_PASSWORD || "Tech@1234",
      };
  }
}

export interface CloudinaryServerConfig {
  cloudName: string;
  apiKey?: string;
  apiSecret?: string;
  uploadPreset?: string;
  mode: "signed" | "preset" | "unconfigured";
}

export function getCloudinaryServerConfig(): CloudinaryServerConfig {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  const uploadPreset = (process.env.CLOUDINARY_UPLOAD_PRESET || "").trim();

  if (cloudName && apiKey && apiSecret) {
    return {
      cloudName,
      apiKey,
      apiSecret,
      mode: "signed",
    };
  }

  if (cloudName && uploadPreset) {
    return {
      cloudName,
      uploadPreset,
      mode: "preset",
    };
  }

  return {
    cloudName: "",
    mode: "unconfigured",
  };
}
