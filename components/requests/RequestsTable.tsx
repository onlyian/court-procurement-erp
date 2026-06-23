"use client";

import { useState } from "react";
import { Search, Filter } from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { IssueItemModal } from "@/components/requests/IssueItemModal";
import type { Request, InventoryItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";

interface RequestsTableProps {
  requests: Request[];
  inventory: InventoryItem[];
}

export function RequestsTable({ requests, inventory }: RequestsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Pending");

  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.requester_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.item_name_requested.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || req.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search name, item, or department..."
            className="pl-9 bg-slate-950 border-slate-800 text-sm h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />
          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "All")}>
            <SelectTrigger className="w-[140px] h-9 bg-slate-950 border-slate-800 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Allocated">Allocated</SelectItem>
              <SelectItem value="Denied">Denied</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table Area */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left">
          <thead className="sticky top-0 bg-slate-900 shadow-[0_1px_0_0_#1e293b] z-10 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Requester</th>
              <th className="px-4 py-3 font-medium">Department</th>
              <th className="px-4 py-3 font-medium">Item Requested</th>
              <th className="px-4 py-3 font-medium text-right">Qty</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No requests found matching your filters.
                </td>
              </tr>
            ) : (
              filteredRequests.map((req) => (
                <tr
                  key={req.id}
                  className="hover:bg-slate-800/20 transition-colors group"
                >
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                    {format(new Date(req.form_timestamp), "MMM d, HH:mm")}
                  </td>
                  <td className="px-4 py-3 text-slate-200 font-medium">
                    {req.requester_name}
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    <span className="bg-slate-800 px-2 py-0.5 rounded text-xs">
                      {req.department}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-200">
                    {req.item_name_requested}
                    <div className="text-xs text-slate-500 mt-0.5">
                      {req.request_type}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-white">
                    {req.quantity_requested}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-medium border-0",
                        req.status === "Pending" && "bg-amber-500/10 text-amber-400",
                        req.status === "Allocated" && "bg-emerald-500/10 text-emerald-400",
                        req.status === "Denied" && "bg-red-500/10 text-red-400"
                      )}
                    >
                      {req.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {req.status === "Pending" ? (
                      <IssueItemModal request={req} inventory={inventory} />
                    ) : (
                      <span className="text-xs text-slate-600 italic px-2">
                        Processed
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
