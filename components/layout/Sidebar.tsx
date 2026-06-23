"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Scale,
  Package,
  PackageSearch,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "KPIs & Inventory Overview",
  },
  {
    label: "Requests",
    href: "/requests",
    icon: ClipboardList,
    description: "Incoming Form Submissions",
  },
  {
    label: "Inventory",
    href: "/inventory",
    icon: PackageSearch,
    description: "Stock & Asset Management",
  },
  {
    label: "Quarterly Reports",
    href: "/reports",
    icon: BarChart3,
    description: "Q1–Q4 Distribution Analysis",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900">
      {/* Logo / Brand */}
      <div className="flex items-center gap-3 border-b border-slate-800 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500">
          <Scale className="h-5 w-5 text-slate-950" />
        </div>
        <div>
          <p className="text-sm font-bold leading-none text-white">
            Court Procurement
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Officer Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-100 border border-transparent"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors",
                  isActive
                    ? "text-amber-400"
                    : "text-slate-500 group-hover:text-slate-300"
                )}
              />
              <div className="min-w-0">
                <p className="truncate leading-none">{item.label}</p>
                <p
                  className={cn(
                    "mt-0.5 truncate text-xs leading-none",
                    isActive ? "text-amber-400/70" : "text-slate-600"
                  )}
                >
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800 px-6 py-4">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-slate-500" />
          <p className="text-xs text-slate-500">
            Procurement ERP v1.0
          </p>
        </div>
      </div>
    </aside>
  );
}
