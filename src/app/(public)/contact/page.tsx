import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactForm } from "@/components/public/contact-form";

export const metadata: Metadata = {
  title: "Contact Dispatch Desk",
  description:
    "Reach the FSMS regional dispatch center for commercial contracts, technician onboarding, and support.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Dispatch Support
            </p>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
              Contact Operations Desk
            </h1>
            <p className="text-sm leading-relaxed text-[#525E70]">
              Have questions about multi-site maintenance scheduling, technician
              onboarding, or an active invoice? Reach our dispatch team below.
            </p>
          </div>

          <Card>
            <CardContent className="p-5 space-y-4 text-sm text-[#334155]">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Dhaka Operations Office
                  </p>
                  <p className="text-[#525E70]">Gulshan-2, Dhaka 1212, Bangladesh</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#1D4ED8] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A]">
                    Dispatch Hours
                  </p>
                  <p className="text-[#525E70]">Saturday to Thursday, 09:00 to 18:00</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#15803D] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A]">Phone</p>
                  <p className="font-mono text-xs text-[#525E70] tabular-nums">
                    +880 1711-000000
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#525E70] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A]">Support Email</p>
                  <p className="text-[#525E70]">dispatch@fsms.com</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Send an Inquiry</CardTitle>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
