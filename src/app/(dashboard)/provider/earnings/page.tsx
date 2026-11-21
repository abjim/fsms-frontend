import type { Metadata } from "next";
import { ProviderEarningsView } from "@/components/provider/provider-earnings-view";

export const metadata: Metadata = {
  title: "Earnings & Reviews",
};

export default function ProviderEarningsPage() {
  return <ProviderEarningsView />;
}
