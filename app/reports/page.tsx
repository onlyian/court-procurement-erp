// ============================================================
// QUARTERLY REPORTS VIEW — Server Component Wrapper
// Renders the client-side report generator.
// ============================================================
import { QuarterlyReportClient } from "@/components/reports/QuarterlyReportClient";

export const metadata = {
  title: "Quarterly Reports | Procurement ERP",
};

export default function ReportsPage() {
  return (
    <div className="space-y-6 flex flex-col h-full">
      <div>
        <h1 className="text-2xl font-bold text-white">Quarterly Reports</h1>
        <p className="mt-1 text-sm text-slate-400">
          Generate, print, and export aggregated inventory utilization data.
        </p>
      </div>

      <div className="flex-1 rounded-xl border border-slate-800 bg-slate-900 overflow-hidden flex flex-col">
        <QuarterlyReportClient />
      </div>
    </div>
  );
}
