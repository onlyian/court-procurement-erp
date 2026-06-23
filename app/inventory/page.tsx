import { getAllInventoryItems } from "@/lib/queries/inventory";
import { InventoryTable } from "@/components/inventory/InventoryTable";

export const metadata = {
  title: "Master Inventory | Procurement ERP",
};

export const revalidate = 0; // Disable static caching for real-time inventory updates

export default async function InventoryPage() {
  const initialItems = await getAllInventoryItems();

  return (
    <div className="space-y-6 flex flex-col h-full">
      <div>
        <h1 className="text-2xl font-bold text-white">Master Inventory</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage stock levels, categories, and thresholds.
        </p>
      </div>

      <div className="flex-1">
        <InventoryTable initialItems={initialItems} />
      </div>
    </div>
  );
}
