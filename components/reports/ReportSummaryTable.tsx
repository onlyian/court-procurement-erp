import type { QuarterlyReportRow } from "@/lib/types/database";

export function ReportSummaryTable({ data }: { data: QuarterlyReportRow[] }) {
  // Group data by Category
  const groupedData = data.reduce((acc, row) => {
    if (!acc[row.category]) {
      acc[row.category] = [];
    }
    acc[row.category].push(row);
    return acc;
  }, {} as Record<string, QuarterlyReportRow[]>);

  // Calculate grand totals
  let grandTotalAllocated = 0;
  let grandTotalRequests = 0;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-800 text-slate-200">
          <tr>
            <th className="px-4 py-3 font-semibold border-b border-slate-700 w-1/4">Category</th>
            <th className="px-4 py-3 font-semibold border-b border-slate-700 w-1/3">Item Name</th>
            <th className="px-4 py-3 font-semibold border-b border-slate-700">Department</th>
            <th className="px-4 py-3 font-semibold border-b border-slate-700 text-right">Requests Processed</th>
            <th className="px-4 py-3 font-semibold border-b border-slate-700 text-right">Total Qty Allocated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 text-slate-300">
          {Object.entries(groupedData).map(([category, rows]) => {
            return rows.map((row, index) => {
              grandTotalAllocated += row.total_allocated;
              grandTotalRequests += row.total_requests;

              return (
                <tr key={`${category}-${row.item_name}-${row.department}`} className="hover:bg-slate-800/50">
                  {/* Row spanning for the category column to keep it clean */}
                  {index === 0 ? (
                    <td
                      rowSpan={rows.length}
                      className="px-4 py-3 font-medium text-slate-200 align-top border-r border-slate-800/50 bg-slate-900/50"
                    >
                      {category}
                    </td>
                  ) : null}
                  <td className="px-4 py-3">{row.item_name}</td>
                  <td className="px-4 py-3">{row.department}</td>
                  <td className="px-4 py-3 text-right">{row.total_requests}</td>
                  <td className="px-4 py-3 text-right font-semibold text-white">
                    {row.total_allocated}
                  </td>
                </tr>
              );
            });
          })}
        </tbody>
        <tfoot className="bg-slate-800/80 font-bold text-white border-t-2 border-slate-700">
          <tr>
            <td colSpan={3} className="px-4 py-3 text-right uppercase tracking-wider text-xs">
              Grand Total
            </td>
            <td className="px-4 py-3 text-right">{grandTotalRequests}</td>
            <td className="px-4 py-3 text-right text-emerald-400">{grandTotalAllocated}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
