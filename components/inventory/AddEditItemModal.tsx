"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PackagePlus, Edit2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

import type { InventoryItem } from "@/lib/types/database";

interface AddEditItemModalProps {
  itemToEdit?: InventoryItem;
  trigger?: React.ReactElement;
}

const CATEGORIES = [
  "Office Supplies",
  "Personal/Sanitaries",
  "Furniture",
  "Technology",
  "Legal Stationery",
  "Cleaning Supplies",
  "Other",
];

export function AddEditItemModal({ itemToEdit, trigger }: AddEditItemModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!itemToEdit;

  // Form state
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [totalStock, setTotalStock] = useState(0);
  const [availableStock, setAvailableStock] = useState(0);
  const [unit, setUnit] = useState("pcs");
  const [threshold, setThreshold] = useState(5);

  // Sync state when editing or opening
  useEffect(() => {
    if (open) {
      if (itemToEdit) {
        setItemName(itemToEdit.item_name);
        setCategory(itemToEdit.category);
        setTotalStock(itemToEdit.total_stock);
        setAvailableStock(itemToEdit.available_stock);
        setUnit(itemToEdit.unit);
        setThreshold(itemToEdit.low_stock_threshold);
      } else {
        setItemName("");
        setCategory("");
        setTotalStock(0);
        setAvailableStock(0);
        setUnit("pcs");
        setThreshold(5);
      }
      setError(null);
    }
  }, [open, itemToEdit]);

  const handleSubmit = async () => {
    if (!itemName || !category || !unit) {
      setError("Please fill in all required text fields.");
      return;
    }
    if (totalStock < 0 || availableStock < 0 || threshold < 0) {
      setError("Number fields cannot be negative.");
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      id: itemToEdit?.id, // Only for PUT
      item_name: itemName.trim(),
      category,
      total_stock: totalStock,
      available_stock: availableStock,
      unit: unit.trim(),
      low_stock_threshold: threshold,
    };

    try {
      const response = await fetch("/api/inventory", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save item.");
      }

      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const defaultTrigger = isEditing ? (
    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400 hover:text-blue-300 hover:bg-blue-900/50">
      <Edit2 className="h-4 w-4" />
      <span className="sr-only">Edit</span>
    </Button>
  ) : (
    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
      <PackagePlus className="mr-2 h-4 w-4" />
      Add New Item
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger || defaultTrigger} />
      <DialogContent className="bg-slate-900 border-slate-800 text-slate-200 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            {isEditing ? <Edit2 className="h-5 w-5 text-blue-500" /> : <PackagePlus className="h-5 w-5 text-emerald-500" />}
            {isEditing ? "Edit Inventory Item" : "Add New Item"}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {isEditing ? "Update details for this item." : "Create a new item in the master inventory."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {error && (
            <Alert variant="destructive" className="bg-red-950 border-red-900 text-red-200">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Label htmlFor="itemName" className="text-slate-400">Item Name</Label>
            <Input
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g., A4 Bond Paper (Ream)"
              className="bg-slate-950 border-slate-800"
            />
          </div>

          <div className="grid gap-2">
            <Label className="text-slate-400">Category</Label>
            <Select value={category} onValueChange={(val) => setCategory(val || "")}>
              <SelectTrigger className="bg-slate-950 border-slate-800">
                <SelectValue placeholder="Select a category" />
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

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="totalStock" className="text-slate-400">Total Stock</Label>
              <Input
                id="totalStock"
                type="number"
                min={0}
                value={totalStock}
                onChange={(e) => setTotalStock(Number(e.target.value))}
                className="bg-slate-950 border-slate-800"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="availableStock" className="text-slate-400">Available Stock</Label>
              <Input
                id="availableStock"
                type="number"
                min={0}
                value={availableStock}
                onChange={(e) => setAvailableStock(Number(e.target.value))}
                className="bg-slate-950 border-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="unit" className="text-slate-400">Unit</Label>
              <Input
                id="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g., pcs, Ream"
                className="bg-slate-950 border-slate-800"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="threshold" className="text-slate-400">Low Stock Threshold</Label>
              <Input
                id="threshold"
                type="number"
                min={0}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="bg-slate-950 border-slate-800"
              />
            </div>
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
            onClick={handleSubmit}
            disabled={loading}
            className={isEditing ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save Changes" : "Create Item"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
