"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  delayMs?: number;
  className?: string;
  "aria-label"?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  delayMs = 350,
  className,
  "aria-label": ariaLabel = "Search",
}: SearchInputProps) {
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const currentValue = draft && draft.base === value ? draft.text : value;
  const debouncedValue = useDebounce(currentValue, delayMs);

  useEffect(() => {
    if (debouncedValue !== value) {
      onChange(debouncedValue);
    }
  }, [debouncedValue, value, onChange]);

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
      <Input
        type="search"
        value={currentValue}
        onChange={(e) => setDraft({ base: value, text: e.target.value })}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="pl-9 pr-8"
      />
      {currentValue ? (
        <button
          type="button"
          onClick={() => {
            setDraft(null);
            onChange("");
          }}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
