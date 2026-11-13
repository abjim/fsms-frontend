import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "blue" | "amber" | "green" | "slate";
}

const TONE_CLASSES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  blue: "bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]",
  amber: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
  green: "bg-[#F0FDF4] text-[#15803D] border-[#DCFCE7]",
  slate: "bg-[#F1EFEA] text-[#334155] border-[#E4E2DC]",
};

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#525E70]">
              {title}
            </p>
            <p className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums">
              {value}
            </p>
            {hint ? (
              <p className="text-xs text-[#64748B] truncate">{hint}</p>
            ) : null}
          </div>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
              TONE_CLASSES[tone],
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
