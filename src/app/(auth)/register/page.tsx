import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Register a Customer or Field Technician account on FSMS.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
