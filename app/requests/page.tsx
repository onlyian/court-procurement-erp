// ============================================================
// REQUESTS VIEW — Server Component
// Fetches all requests and current inventory state for the table
// ============================================================
import { getAllRequests } from "@/lib/queries/requests";
import { getAllInventoryItems } from "@/lib/queries/inventory";
import { RequestsTable } from "@/components/requests/RequestsTable";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function RequestsPage() {
  const [requests, inventory] = await Promise.all([
    getAllRequests(),
    getAllInventoryItems(),
  ]);

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div>
        <h1 className="text-2xl font-bold text-white">Requests Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Process incoming form submissions and allocate inventory items.
        </p>
      </div>

      <div className="flex-1 rounded-xl border border-slate-800 bg-slate-900 p-1 flex flex-col overflow-hidden min-h-[500px]">
        {/* Client component handles search, filtering, and the Issue modal */}
        <RequestsTable requests={requests} inventory={inventory} />
      </div>
    </div>
  );
}
