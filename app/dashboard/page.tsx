// ============================================================
// DASHBOARD VIEW — KPI Cards + Bar Chart + Pie Chart
// Server Component: fetches data directly from Supabase
// ============================================================
import { Suspense } from "react";
import { getAllInventoryItems } from "@/lib/queries/inventory";
import { countPendingRequests, getAllRequests } from "@/lib/queries/requests";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { StockBarChart } from "@/components/dashboard/StockBarChart";
import { DepartmentPieChart } from "@/components/dashboard/DepartmentPieChart";
import {
  ShoppingCart,
  Package,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import type { InventoryItem, Request } from "@/lib/types/database";

export const dynamic = "force-dynamic"; // Always fetch fresh data
export const revalidate = 0;

export default async function DashboardPage() {
  // Parallel data fetching
  const [inventoryItems, pendingCount, allRequests] = await Promise.all([
    getAllInventoryItems(),
    countPendingRequests(),
    getAllRequests(),
  ]);

  // Calculate low stock items (available_stock <= low_stock_threshold)
  const lowStockItems = inventoryItems.filter(
    (item) => item.available_stock <= item.low_stock_threshold
  );

  // Prepare bar chart data: all inventory items with stock levels
  const barChartData = inventoryItems
    .slice(0, 15) // Show top 15 items for readability
    .map((item) => ({
      name:
        item.item_name.length > 20
          ? item.item_name.substring(0, 18) + "…"
          : item.item_name,
      fullName: item.item_name,
      available: item.available_stock,
      total: item.total_stock,
      threshold: item.low_stock_threshold,
      unit: item.unit,
    }));

  // Prepare pie chart data: allocated requests grouped by department
  const allocatedRequests = allRequests.filter(
    (r) => r.status === "Allocated"
  );
  const departmentMap = new Map<string, number>();
  for (const request of allocatedRequests) {
    const current = departmentMap.get(request.department) ?? 0;
    departmentMap.set(request.department, current + request.quantity_requested);
  }
  const pieChartData = Array.from(departmentMap.entries())
    .map(([department, value]) => ({ department, value }))
    .sort((a, b) => b.value - a.value);

  // Total allocated items count (fulfilled requests)
  const totalAllocated = allRequests.filter(
    (r) => r.status === "Allocated"
  ).length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Procurement Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time inventory status and departmental utilization overview.
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Pending Requests"
          value={pendingCount.toString()}
          subtitle="Awaiting officer processing"
          icon={ShoppingCart}
          trend={pendingCount > 5 ? "high" : pendingCount > 0 ? "normal" : "good"}
          accentColor="amber"
        />
        <KpiCard
          title="Total Inventory Items"
          value={inventoryItems.length.toString()}
          subtitle="Tracked across all categories"
          icon={Package}
          trend="normal"
          accentColor="blue"
        />
        <KpiCard
          title="Low Stock Warnings"
          value={lowStockItems.length.toString()}
          subtitle={
            lowStockItems.length > 0
              ? `${lowStockItems[0].item_name} is critically low`
              : "All items sufficiently stocked"
          }
          icon={AlertTriangle}
          trend={
            lowStockItems.length > 3
              ? "high"
              : lowStockItems.length > 0
              ? "normal"
              : "good"
          }
          accentColor="red"
        />
        <KpiCard
          title="Total Allocated"
          value={totalAllocated.toString()}
          subtitle="Requests fulfilled all-time"
          icon={TrendingUp}
          trend="good"
          accentColor="emerald"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Bar Chart — Stock Levels (takes 3/5 width on xl) */}
        <div className="xl:col-span-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-white">
                Inventory Stock Levels
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Current available stock vs. total stock per item
              </p>
            </div>
            <Suspense
              fallback={
                <div className="flex h-64 items-center justify-center text-slate-500">
                  Loading chart...
                </div>
              }
            >
              <StockBarChart data={barChartData} />
            </Suspense>
          </div>
        </div>

        {/* Pie Chart — Utilization by Department (takes 2/5 width on xl) */}
        <div className="xl:col-span-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-white">
                Utilization by Department
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Item allocation distribution across court sections
              </p>
            </div>
            <Suspense
              fallback={
                <div className="flex h-64 items-center justify-center text-slate-500">
                  Loading chart...
                </div>
              }
            >
              <DepartmentPieChart data={pieChartData} />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Low Stock Alert Table */}
      {lowStockItems.length > 0 && (
        <div className="rounded-xl border border-red-500/20 bg-red-950/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <h2 className="text-base font-semibold text-red-300">
              Low Stock Alerts ({lowStockItems.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-red-500/20 text-left text-xs text-red-400/70 uppercase tracking-wider">
                  <th className="pb-2 pr-4">Item Name</th>
                  <th className="pb-2 pr-4">Category</th>
                  <th className="pb-2 pr-4">Available</th>
                  <th className="pb-2 pr-4">Threshold</th>
                  <th className="pb-2">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-500/10">
                {lowStockItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-4 text-slate-200 font-medium">
                      {item.item_name}
                    </td>
                    <td className="py-2 pr-4 text-slate-400">{item.category}</td>
                    <td className="py-2 pr-4">
                      <span className="font-bold text-red-400">
                        {item.available_stock}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-slate-400">
                      {item.low_stock_threshold}
                    </td>
                    <td className="py-2 text-slate-400">{item.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
