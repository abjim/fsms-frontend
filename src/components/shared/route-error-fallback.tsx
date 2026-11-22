"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RouteErrorFallback({
  error,
  retry,
  reset,
  homeHref = "/",
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
  homeHref?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleRetry = () => {
    if (retry) {
      retry();
      return;
    }
    reset?.();
  };

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h2 className="font-heading text-xl font-bold text-[#0F172A]">
        Unable to load this view
      </h2>
      <p className="mt-2 text-sm text-[#525E70]">
        Something unexpected interrupted the request. Try reloading the view or
        return to the main console.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={handleRetry}>
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
        <Button asChild variant="outline">
          <Link href={homeHref}>
            <Home className="h-4 w-4" />
            Return Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
