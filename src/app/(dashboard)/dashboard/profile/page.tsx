import type { Metadata } from "next";
import { CustomerProfileView } from "@/components/customer/customer-profile-view";

export const metadata: Metadata = {
  title: "Profile & Security",
};

export default function CustomerProfilePage() {
  return <CustomerProfileView />;
}
