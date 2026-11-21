import type { Metadata } from "next";
import { ProviderProfileView } from "@/components/provider/provider-profile-view";

export const metadata: Metadata = {
  title: "Availability & Profile",
};

export default function ProviderProfilePage() {
  return <ProviderProfileView />;
}
