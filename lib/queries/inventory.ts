import { createServerClient } from "@/lib/supabase/server";
import type { InventoryItem } from "@/lib/types/database";

export async function getAllInventoryItems(): Promise<InventoryItem[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("category", { ascending: true })
    .order("item_name", { ascending: true });

  if (error) throw new Error(`Failed to fetch inventory: ${error.message}`);
  return (data ?? []) as InventoryItem[];
}

export async function getLowStockItems(): Promise<InventoryItem[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .filter("available_stock", "lte", "low_stock_threshold")
    .order("available_stock", { ascending: true });

  if (error) throw new Error(`Failed to fetch low stock items: ${error.message}`);
  return (data ?? []) as InventoryItem[];
}

/**
 * Deduct quantity from available_stock after a successful allocation.
 */
export async function decrementAvailableStock(
  itemName: string,
  quantityToDeduct: number
): Promise<void> {
  const supabase = createServerClient();

  // Fetch current stock first
  const { data: item, error: fetchError } = await supabase
    .from("inventory")
    .select("id, available_stock")
    .ilike("item_name", itemName.trim())
    .single();

  if (fetchError || !item) {
    throw new Error(
      `Could not find inventory item matching "${itemName}": ` +
        (fetchError?.message ?? "No matching record found.")
    );
  }

  if (item.available_stock < quantityToDeduct) {
    throw new Error(
      `Insufficient stock for "${itemName}". ` +
        `Available: ${item.available_stock}, Requested: ${quantityToDeduct}`
    );
  }

  const newAvailableStock = item.available_stock - quantityToDeduct;

  const { error: updateError } = await supabase
    .from("inventory")
    .update({ available_stock: newAvailableStock })
    .eq("id", item.id);

  if (updateError) {
    throw new Error(`Failed to update stock for "${itemName}": ${updateError.message}`);
  }
}

export async function createInventoryItem(
  item: Omit<InventoryItem, "id" | "created_at" | "updated_at">
): Promise<InventoryItem> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("inventory")
    .insert([item])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create inventory item: ${error.message}`);
  }
  return data as InventoryItem;
}

export async function updateInventoryItem(
  id: string,
  updates: Partial<Omit<InventoryItem, "id" | "created_at" | "updated_at">>
): Promise<InventoryItem> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("inventory")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update inventory item: ${error.message}`);
  }
  return data as InventoryItem;
}
