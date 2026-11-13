import Link from "next/link";
import { Clock, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-[#E4E2DC] bg-[#0F172A] text-[#CBD5E1]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155]">
                <Wrench className="h-4 w-4 text-[#F59E0B]" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight">
                FSMS
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Structured field service dispatch for HVAC, electrical systems,
              plumbing, and commercial appliance maintenance with verified
              work-order tracking and SSLCommerz digital billing.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
              <span>Schedule-conflict protected dispatch</span>
            </div>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Service Categories & Technicians
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing & Billing Structure
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Operations & Standards
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Support Desk
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white">
              Role Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Demo & Account Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Customer & Technician Signup
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link href="/provider" className="hover:text-white transition-colors">
                  Technician Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin Command Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white">
              Dispatch Center
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#94A3B8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
                <span>Gulshan-2 Operations Hub, Dhaka 1212</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span>Sat to Thu, 09:00 to 18:00</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                <span className="tabular-nums">+880 1711-000000</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#1E293B] pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p>Field Service Management System (FSMS). All operations connected live.</p>
          <p>Payments processed securely via SSLCommerz (BDT).</p>
        </div>
      </div>
    </footer>
  );
}
