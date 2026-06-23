import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type TrendType = "good" | "normal" | "high";
type AccentColor = "amber" | "blue" | "red" | "emerald";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  trend: TrendType;
  accentColor: AccentColor;
}

const accentMap: Record<AccentColor, { bg: string; icon: string; border: string }> = {
  amber: {
    bg: "bg-amber-500/10",
    icon: "text-amber-400",
    border: "border-amber-500/20",
  },
  blue: {
    bg: "bg-blue-500/10",
    icon: "text-blue-400",
    border: "border-blue-500/20",
  },
  red: {
    bg: "bg-red-500/10",
    icon: "text-red-400",
    border: "border-red-500/20",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    icon: "text-emerald-400",
    border: "border-emerald-500/20",
  },
};

const trendBadgeMap: Record<TrendType, { label: string; className: string }> = {
  good: {
    label: "On track",
    className: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  },
  normal: {
    label: "Active",
    className: "bg-slate-700 text-slate-300 border border-slate-600",
  },
  high: {
    label: "Attention",
    className: "bg-red-500/10 text-red-400 border border-red-500/20",
  },
};

export function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor,
}: KpiCardProps) {
  const accent = accentMap[accentColor];
  const badge = trendBadgeMap[trend];

  return (
    <div
      className={cn(
        "rounded-xl border bg-slate-900 p-5 transition-all duration-200",
        "hover:border-slate-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20",
        accent.border
      )}
    >
      <div className="flex items-start justify-between">
        <div className={cn("rounded-lg p-2.5", accent.bg)}>
          <Icon className={cn("h-5 w-5", accent.icon)} />
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium",
            badge.className
          )}
        >
          {badge.label}
        </span>
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-white tabular-nums">{value}</p>
        <p className="mt-0.5 text-sm font-medium text-slate-300">{title}</p>
        <p className="mt-1 text-xs text-slate-500 leading-snug">{subtitle}</p>
      </div>
    </div>
  );
}
