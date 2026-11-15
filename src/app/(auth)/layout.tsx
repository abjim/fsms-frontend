import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Wrench } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F8F7F4]">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0F172A] p-10 text-white">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E293B] border border-[#334155]">
              <Wrench className="h-4 w-4 text-[#F59E0B]" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight">
              FSMS
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
        </div>

        <div className="space-y-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#334155]">
            <Image
              src="/images/service-electrical.jpg"
              alt="Field technician inspecting electrical wiring"
              fill
              sizes="40vw"
              className="object-cover"
            />
          </div>
          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-bold leading-snug">
              Operational visibility for every customer, technician, and
              dispatcher.
            </h2>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>HTTP-only cookie sessions with role isolation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>Real-time schedule conflict protection</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>SSLCommerz invoice settlement in BDT</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Field Service Management System · Connected to live FSMS API
        </p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
                <Wrench className="h-4 w-4 text-[#F59E0B]" />
              </span>
              <span className="font-heading text-base font-bold text-[#0F172A]">
                FSMS
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#525E70] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
