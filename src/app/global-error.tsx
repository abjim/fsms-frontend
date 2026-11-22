"use client";

export default function GlobalError({
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#F8F7F4] text-[#0F172A] px-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Application Error</h1>
          <p className="text-sm text-[#525E70]">
            A critical rendering error occurred. Please try reloading the page.
          </p>
          <button
            type="button"
            onClick={() => (retry ? retry() : reset?.())}
            className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
