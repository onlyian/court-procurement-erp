"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { PackageOpen, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";

import type { Request, InventoryItem } from "@/lib/types/database";

interface IssueItemModalProps {
  request: Request;
  inventory: InventoryItem[];
}

export function IssueItemModal({ request, inventory }: IssueItemModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [quantity, setQuantity] = useState<number>(request.quantity_requested);
  const [notes, setNotes] = useState("");
  const [signatureMarked, setSignatureMarked] = useState(false);

  // Find exact inventory match by name (case insensitive)
  const matchedItem = inventory.find(
    (item) => item.item_name.toLowerCase() === request.item_name_requested.toLowerCase()
  );

  const isOutOfStock = matchedItem ? matchedItem.available_stock <= 0 : false;
  const insufficientStock = matchedItem ? matchedItem.available_stock < quantity : false;

  const handleIssue = async () => {
    if (!matchedItem) {
      setError("Cannot issue. Item not found in inventory.");
      return;
    }
    if (quantity <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }
    if (insufficientStock) {
      setError("Insufficient stock available.");
      return;
    }
    if (!signatureMarked) {
      setError("Receiver signature must be verified.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/allocations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request_id: request.id,
          item_name: matchedItem.item_name,
          quantity_allocated: quantity,
          receiver_signature_marked: signatureMarked,
          notes: notes.trim() === "" ? undefined : notes,
          allocated_by: "Procurement Officer", // In a real app, from auth session
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process allocation.");
      }

      setOpen(false);
      router.refresh(); // Refresh page to reflect new status and inventory
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white" />}>
        Issue Item
      </DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-200 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <PackageOpen className="h-5 w-5 text-amber-500" />
            Issue Procurement Request
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Process request for {request.requester_name} ({request.department}).
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {error && (
            <Alert variant="destructive" className="bg-red-950 border-red-900 text-red-200">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Request Details Readonly */}
          <div className="rounded-md bg-slate-950 p-3 text-sm border border-slate-800 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Requested Item:</span>
              <span className="font-medium text-white">{request.item_name_requested}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Requested Qty:</span>
              <span className="font-medium text-white">{request.quantity_requested}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date:</span>
              <span className="text-slate-300">
                {format(new Date(request.form_timestamp), "MMM d, yyyy")}
              </span>
            </div>
          </div>

          {/* Inventory Match Status */}
          <div className="space-y-2">
            <Label className="text-slate-400">Inventory Status</Label>
            {!matchedItem ? (
              <div className="text-sm text-red-400 p-2 border border-red-500/20 bg-red-500/10 rounded">
                Item not found in master inventory. Verify name.
              </div>
            ) : (
              <div className="flex items-center justify-between text-sm p-2 border border-slate-800 bg-slate-950 rounded">
                <span className="text-emerald-400">{matchedItem.item_name}</span>
                <span className="text-slate-400">
                  Available: <strong className="text-white">{matchedItem.available_stock} {matchedItem.unit}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Action Form */}
          <div className="grid gap-2">
            <Label htmlFor="qty" className="text-slate-400">Quantity to Issue</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              disabled={!matchedItem || isOutOfStock}
              className="bg-slate-950 border-slate-800"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes" className="text-slate-400">Notes (Optional)</Label>
            <Input
              id="notes"
              placeholder="e.g., Partial fulfillment"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={!matchedItem || isOutOfStock}
              className="bg-slate-950 border-slate-800"
            />
          </div>

          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id="signature"
              checked={signatureMarked}
              onCheckedChange={(val) => setSignatureMarked(val as boolean)}
              disabled={!matchedItem || isOutOfStock}
              className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
            />
            <Label
              htmlFor="signature"
              className="text-sm font-medium leading-none text-slate-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Receiver signature verified on paper log
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={loading}
            className="text-slate-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleIssue}
            disabled={!matchedItem || isOutOfStock || loading || insufficientStock || !signatureMarked}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Issue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
