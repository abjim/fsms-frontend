import Link from "next/link";
import { Compass, Home, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7F4] px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] text-white">
        <Wrench className="h-6 w-6 text-[#F59E0B]" />
      </div>
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#1D4ED8]">
        404 · Route Not Found
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
        This dispatch page does not exist
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#525E70]">
        The URL you requested may have moved or the work-order reference is
        incorrect.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="h-4 w-4" />
            Go to Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/services">
            <Compass className="h-4 w-4" />
            Browse Services
          </Link>
        </Button>
      </div>
    </div>
  );
}
