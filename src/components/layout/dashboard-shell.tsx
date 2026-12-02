"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  BarChart3,
  Briefcase,
  ClipboardList,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Receipt,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RoleBadge } from "@/components/shared/status-badge";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";
import type { UserRole } from "@/types/api";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  CUSTOMER: [
    { href: "/dashboard", label: "My Requests", icon: ClipboardList, exact: true },
    { href: "/dashboard/requests/new", label: "New Request", icon: PlusCircle },
    { href: "/dashboard/invoices", label: "Invoices", icon: Receipt },
    { href: "/dashboard/payments", label: "Payment History", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile & Security", icon: Settings },
  ],
  TECHNICIAN: [
    { href: "/provider", label: "Assigned Work Orders", icon: Briefcase, exact: true },
    { href: "/provider/earnings", label: "Earnings & Reviews", icon: BarChart3 },
    { href: "/provider/profile", label: "Availability & Profile", icon: Settings },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/requests", label: "Service Requests", icon: ClipboardList },
    { href: "/admin/work-orders", label: "Work Orders", icon: Wrench },
    { href: "/admin/manage", label: "Users & Categories", icon: Users },
    { href: "/admin/invoices", label: "Invoices", icon: FileText },
    { href: "/admin/reports", label: "Audit Logs", icon: Activity },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  userName: string;
  userEmail: string;
  children: ReactNode;
}

export function DashboardShell({
  role,
  userName,
  userEmail,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    sidebarCollapsed,
    mobileMenuOpen,
    toggleSidebarCollapsed,
    setMobileMenuOpen,
  } = useUiStore();

  const navItems = ROLE_NAV_ITEMS[role];

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/logout", {
        method: "POST",
        isAuthRoute: true,
      });
    } catch {
      // proceed with redirect even if request fails
    }
    queryClient.clear();
    toast.success("Signed out");
    router.replace("/login");
  };

  const renderLinks = (compact: boolean) => (
    <nav aria-label="Dashboard Navigation" className="space-y-1">
      {navItems.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileMenuOpen(false)}
            title={compact ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-[#EFF6FF] text-[#1D4ED8] border border-[#DBEAFE]"
                : "text-[#475569] hover:bg-[#F1EFEA] hover:text-[#0F172A]",
              compact && "justify-center px-2",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!compact ? <span className="truncate">{item.label}</span> : null}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F7F4]">
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-[#E4E2DC] bg-white transition-all duration-200 shrink-0",
          sidebarCollapsed ? "w-[74px]" : "w-64",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E4E2DC] px-4">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 overflow-hidden",
              sidebarCollapsed && "justify-center w-full",
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white">
              <Wrench className="h-4 w-4 text-[#F59E0B]" />
            </span>
            {!sidebarCollapsed ? (
              <span className="font-heading text-base font-bold text-[#0F172A]">
                FSMS
              </span>
            ) : null}
          </Link>
          {!sidebarCollapsed ? (
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label="Collapse sidebar"
              className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1EFEA] hover:text-[#0F172A] cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {sidebarCollapsed ? (
            <div className="mb-3 flex justify-center">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                aria-label="Expand sidebar"
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1EFEA] hover:text-[#0F172A] cursor-pointer"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          ) : null}
          {renderLinks(sidebarCollapsed)}
        </div>

        <div className="border-t border-[#E4E2DC] p-3 space-y-2">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#525E70] hover:bg-[#F1EFEA] hover:text-[#0F172A]",
              sidebarCollapsed && "justify-center px-2",
            )}
          >
            <Home className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed ? <span>Public Website</span> : null}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer",
              sidebarCollapsed && "justify-center px-2",
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed ? <span>Sign Out</span> : null}
          </button>
        </div>
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E4E2DC] px-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
                  <Wrench className="h-4 w-4 text-[#F59E0B]" />
                </span>
                <span className="font-heading text-base font-bold text-[#0F172A]">
                  FSMS
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1EFEA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderLinks(false)}</div>
            <div className="border-t border-[#E4E2DC] p-3 space-y-2">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#475569] hover:bg-[#F1EFEA]"
              >
                <Home className="h-4 w-4" />
                <span>Public Website</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E4E2DC] bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <RoleBadge role={role} />
            <span className="hidden text-xs text-[#64748B] sm:inline">
              Field Service Operations Console
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] px-3 py-1.5 text-left hover:bg-[#EFECE5] transition-colors cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A] text-xs font-semibold text-white">
                  {userName.slice(0, 1).toUpperCase()}
                </span>
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {userName}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{userEmail}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="px-2.5 py-2">
                <p className="text-xs font-semibold text-[#0F172A]">{userName}</p>
                <p className="text-[11px] text-[#64748B]">{userEmail}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/">Public Website</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/services">Service Directory</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-[#DC2626] focus:bg-[#FEF2F2] focus:text-[#DC2626]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
