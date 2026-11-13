import {
  Droplets,
  Flame,
  Gauge,
  ShieldCheck,
  Snowflake,
  Wrench,
  Zap,
} from "lucide-react";

export function CategoryIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon?: string | null;
  className?: string;
}) {
  const key = (icon || "").toLowerCase().trim();
  if (key.includes("snow") || key.includes("ac") || key.includes("hvac")) {
    return <Snowflake className={className} />;
  }
  if (key.includes("zap") || key.includes("elec")) {
    return <Zap className={className} />;
  }
  if (key.includes("drop") || key.includes("plumb") || key.includes("water")) {
    return <Droplets className={className} />;
  }
  if (key.includes("flame") || key.includes("heat")) {
    return <Flame className={className} />;
  }
  if (key.includes("gauge") || key.includes("inspect")) {
    return <Gauge className={className} />;
  }
  if (key.includes("shield")) {
    return <ShieldCheck className={className} />;
  }
  return <Wrench className={className} />;
}
