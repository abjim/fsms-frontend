"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu, Wrench, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ROLE_DASHBOARD_HOME } from "@/lib/constants";
import type { UserRole } from "@/types/api";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services & Technicians" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function PublicNavbar({
  sessionRole,
  sessionName,
}: {
  sessionRole?: UserRole | null;
  sessionName?: string | null;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = sessionRole
    ? ROLE_DASHBOARD_HOME[sessionRole]
    : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F8F7F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-white">
            <Wrench className="h-4 w-4 text-[#F59E0B]" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-heading text-base font-bold tracking-tight text-[#0F172A]">
              FSMS
            </span>
            <span className="text-[11px] font-medium text-[#525E70]">
              Field Service Portal
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-white text-[#0F172A] shadow-2xs border border-[#E4E2DC]"
                    : "text-[#475569] hover:text-[#0F172A] hover:bg-[#EFECE5]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {sessionRole ? (
            <Button asChild size="sm">
              <Link href={dashboardHref}>
                {sessionName ? `${sessionName.split(" ")[0]}'s Console` : "Open Console"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">
                  Request Service
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6D3CB] bg-white text-[#0F172A] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#E4E2DC] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#EFF6FF] text-[#1D4ED8]"
                      : "text-[#334155] hover:bg-[#F8F7F4]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E4E2DC] pt-4">
            {sessionRole ? (
              <Button asChild className="w-full">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                >
                  Open Console
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    Sign In
                  </Link>
                </Button>
                <Button asChild className="w-full">
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    Create Account
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
