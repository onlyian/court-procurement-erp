"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function TopBar() {
  const router = useRouter();

  const now = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900 px-6">
      <div>
        <p className="text-sm text-slate-400">{now}</p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="text-slate-400 hover:text-white"
          aria-label="Refresh data"
          onClick={() => router.refresh()}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-1.5">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-slate-300">
            Procurement Officer
          </span>
        </div>
      </div>
    </header>
  );
}
