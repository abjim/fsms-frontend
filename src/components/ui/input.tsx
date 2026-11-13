import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-lg border border-[#D6D3CB] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#7C8798] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:border-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#F8F7F4] disabled:opacity-60 transition-colors",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
