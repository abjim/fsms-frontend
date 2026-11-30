import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { Wrench } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import type { UserRole } from "@/types/api";

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F8F7F4]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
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
        </div>
      </div>
    </header>
  );
}

async function NavbarWithSession() {
  const cookieStore = await cookies();
  const roleCookie = cookieStore.get("fsms_role")?.value as UserRole | undefined;
  const nameCookie = cookieStore.get("fsms_user_name")?.value ?? null;
  return (
    <PublicNavbar
      sessionRole={roleCookie ?? null}
      sessionName={nameCookie}
    />
  );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<NavbarFallback />}>
        <NavbarWithSession />
      </Suspense>
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
