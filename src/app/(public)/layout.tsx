import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import type { UserRole } from "@/types/api";

async function NavbarWithSession() {
  const cookieStore = await cookies();
  const roleCookie = cookieStore.get("fsms_role")?.value as UserRole | undefined;
  const nameCookie = cookieStore.get("fsms_user_name")?.value ?? null;
  return <PublicNavbar sessionRole={roleCookie ?? null} sessionName={nameCookie} />;
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<PublicNavbar />}>
        <NavbarWithSession />
      </Suspense>
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
