"use client";

import { useState } from "react";
import { Loader2, FileText, Printer } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReportSummaryTable } from "@/components/reports/ReportSummaryTable";
import { ExportControls } from "@/components/reports/ExportControls";

import type { QuarterlyReportRow } from "@/lib/types/database";

export function QuarterlyReportClient() {
  const currentYear = new Date().getFullYear();
  const currentQuarter = Math.floor((new Date().getMonth() + 3) / 3);

  const [year, setYear] = useState<number>(currentYear);
  const [quarter, setQuarter] = useState<number>(currentQuarter);
  
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<QuarterlyReportRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/quarterly?year=${year}&quarter=${quarter}`);
      const json = await res.json();
      
      if (!res.ok) throw new Error(json.error || "Failed to fetch report.");
      
      setData(json.rows);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-4 p-5 border-b border-slate-800 items-start sm:items-center justify-between bg-slate-900/50">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={year.toString()}
            onValueChange={(val) => setYear(parseInt(val || "0", 10))}
          >
            <SelectTrigger className="w-[120px] bg-slate-950 border-slate-700">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {[currentYear - 2, currentYear - 1, currentYear].map((y) => (
                <SelectItem key={y} value={y.toString()}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={quarter.toString()}
            onValueChange={(val) => setQuarter(parseInt(val || "0", 10))}
          >
            <SelectTrigger className="w-[140px] bg-slate-950 border-slate-700">
              <SelectValue placeholder="Quarter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Q1 (Jan - Mar)</SelectItem>
              <SelectItem value="2">Q2 (Apr - Jun)</SelectItem>
              <SelectItem value="3">Q3 (Jul - Sep)</SelectItem>
              <SelectItem value="4">Q4 (Oct - Dec)</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={fetchReport}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-900/20"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            Generate
          </Button>
        </div>

        {/* Export buttons become active only when data is loaded */}
        {data && <ExportControls data={data} year={year} quarter={quarter} />}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-950/30">
        {error ? (
          <div className="p-4 rounded-lg bg-red-950/30 border border-red-900/50 text-red-400">
            {error}
          </div>
        ) : !data ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <Printer className="h-12 w-12 text-slate-700 mb-4 opacity-50" />
            <p>Select a year and quarter, then click Generate to view the report.</p>
          </div>
        ) : data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <p>No procurement data found for Q{quarter} {year}.</p>
          </div>
        ) : (
          <div id="quarterly-report-print-area" className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl">
            {/* Print Header (Only visible on paper via CSS or shown nicely on screen) */}
            <div className="mb-8 border-b border-slate-800 pb-4 text-center">
              <h2 className="text-xl font-bold text-white uppercase tracking-wider">
                Quarterly Procurement & Inventory Report
              </h2>
              <p className="text-slate-400 mt-1">
                Period: Q{quarter} {year} • Generated: {format(new Date(), "MMM d, yyyy")}
              </p>
            </div>

            <ReportSummaryTable data={data} />
            
            {/* Signature Block (For Print) */}
            <div className="mt-16 pt-8 grid grid-cols-2 gap-8 text-center text-sm">
              <div>
                <div className="w-48 mx-auto border-b border-slate-500 mb-2 h-8" />
                <p className="text-slate-400">Prepared By (Procurement Officer)</p>
              </div>
              <div>
                <div className="w-48 mx-auto border-b border-slate-500 mb-2 h-8" />
                <p className="text-slate-400">Approved By</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
