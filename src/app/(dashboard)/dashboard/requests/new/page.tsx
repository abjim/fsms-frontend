import type { Metadata } from "next";
import { RequestWizardForm } from "@/components/customer/request-wizard-form";

export const metadata: Metadata = {
  title: "New Service Request",
};

export default function NewServiceRequestPage() {
  return <RequestWizardForm />;
}
