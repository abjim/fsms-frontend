"use client";

import { RouteErrorFallback } from "@/components/shared/route-error-fallback";

export default function CustomerError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <RouteErrorFallback
      error={error}
      retry={retry}
      reset={reset}
      homeHref="/dashboard"
    />
  );
}
