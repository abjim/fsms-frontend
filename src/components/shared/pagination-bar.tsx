"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api";

interface PaginationBarProps {
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function PaginationBar({ meta, onPageChange }: PaginationBarProps) {
  if (!meta || meta.total === 0) return null;

  const totalPage = Math.max(1, meta.totalPage);
  const currentPage = meta.page;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#E4E2DC] bg-white px-4 py-3 rounded-b-xl">
      <p className="text-xs text-[#525E70] tabular-nums">
        Showing page <span className="font-semibold text-[#0F172A]">{currentPage}</span> of{" "}
        <span className="font-semibold text-[#0F172A]">{totalPage}</span> ({meta.total}{" "}
        {meta.total === 1 ? "record" : "records"})
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
