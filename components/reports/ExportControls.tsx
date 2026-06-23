import { Printer, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuarterlyReportRow } from "@/lib/types/database";

interface ExportControlsProps {
  data: QuarterlyReportRow[];
  year: number;
  quarter: number;
}

export function ExportControls({ data, year, quarter }: ExportControlsProps) {
  const handlePrint = () => {
    // Adding class triggers the @media print CSS in globals.css
    document.body.classList.add("printing-report");
    window.print();
    // Remove class after print dialog closes
    setTimeout(() => {
      document.body.classList.remove("printing-report");
    }, 500);
  };

  const handleDownloadCSV = () => {
    if (!data || data.length === 0) return;

    // Build CSV headers
    const headers = [
      "Category",
      "Item Name",
      "Department",
      "Total Requests",
      "Total Qty Allocated",
    ];

    // Build CSV rows
    const csvRows = data.map((row) => [
      `"${row.category}"`,
      `"${row.item_name}"`,
      `"${row.department}"`,
      row.total_requests,
      row.total_allocated,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...csvRows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Court_Procurement_Q${quarter}_${year}.csv`);
    document.body.appendChild(link); // Required for Firefox
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        onClick={handlePrint}
        className="bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-300"
      >
        <Printer className="mr-2 h-4 w-4" />
        Print Report
      </Button>
      <Button
        variant="outline"
        onClick={handleDownloadCSV}
        className="bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-300"
      >
        <Download className="mr-2 h-4 w-4" />
        Export CSV
      </Button>
    </div>
  );
}
