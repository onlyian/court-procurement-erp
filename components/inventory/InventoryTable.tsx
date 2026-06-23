"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Search, Filter, AlertTriangle } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AddEditItemModal } from "./AddEditItemModal";
import type { InventoryItem } from "@/lib/types/database";

interface InventoryTableProps {
  initialItems: InventoryItem[];
}

const CATEGORIES = [
  "All Categories",
  "Office Supplies",
  "Personal/Sanitaries",
  "Furniture",
  "Technology",
  "Legal Stationery",
  "Cleaning Supplies",
  "Other",
];

export function InventoryTable({ initialItems }: InventoryTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  // In a real app, we might use SWR or React Query here to keep data fresh,
  // but for now we rely on router.refresh() from the modal to update `initialItems`.
  const items = initialItems;

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.item_name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "All Categories" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-950 border-slate-800 text-sm h-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val || "All Categories")}>
              <SelectTrigger className="w-[180px] h-9 bg-slate-950 border-slate-800 text-sm">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <AddEditItemModal />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border border-slate-800 bg-slate-900/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-950/80 text-slate-400">
              <tr>
                <th className="px-4 py-3 font-medium border-b border-slate-800">Item Name</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800">Category</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800 text-right">Available Stock</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800 text-right">Total Stock</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800">Unit</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800">Status</th>
                <th className="px-4 py-3 font-medium border-b border-slate-800 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No items found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLowStock = item.available_stock <= item.low_stock_threshold;
                  const isOutOfStock = item.available_stock === 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-white">{item.item_name}</td>
                      <td className="px-4 py-3 text-slate-400">{item.category}</td>
                      <td className={`px-4 py-3 text-right font-medium ${isOutOfStock ? "text-red-400" : isLowStock ? "text-amber-400" : "text-emerald-400"}`}>
                        {item.available_stock}
                      </td>
                      <td className="px-4 py-3 text-right">{item.total_stock}</td>
                      <td className="px-4 py-3 text-slate-400">{item.unit}</td>
                      <td className="px-4 py-3">
                        {isOutOfStock ? (
                          <Badge variant="destructive" className="bg-red-950/50 text-red-400 border-red-900/50">Out of Stock</Badge>
                        ) : isLowStock ? (
                          <Badge variant="outline" className="bg-amber-950/50 text-amber-400 border-amber-900/50">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-emerald-950/50 text-emerald-400 border-emerald-900/50">In Stock</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <AddEditItemModal itemToEdit={item} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
