// ============================================================
// ALLOCATIONS API ROUTE
// Handles the "Issue Item" action from the modal.
// Atomically: creates allocation record + updates inventory stock
//             + updates request status to "Allocated"
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

interface AllocationRequestBody {
  request_id: string;
  item_name: string;
  quantity_allocated: number;
  receiver_signature_marked: boolean;
  allocated_by?: string;
  notes?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  let body: AllocationRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const {
    request_id,
    item_name,
    quantity_allocated,
    receiver_signature_marked,
    allocated_by,
    notes,
  } = body;

  // Basic validation
  if (!request_id || typeof request_id !== "string") {
    return NextResponse.json(
      { success: false, error: "request_id is required." },
      { status: 422 }
    );
  }
  if (!item_name || typeof item_name !== "string") {
    return NextResponse.json(
      { success: false, error: "item_name is required." },
      { status: 422 }
    );
  }
  if (
    !quantity_allocated ||
    typeof quantity_allocated !== "number" ||
    quantity_allocated <= 0 ||
    !Number.isInteger(quantity_allocated)
  ) {
    return NextResponse.json(
      { success: false, error: "quantity_allocated must be a positive integer." },
      { status: 422 }
    );
  }

  const supabase = createServerClient();

  // ── Step 1: Verify the request exists and is still Pending ──
  const { data: existingRequest, error: reqFetchError } = await supabase
    .from("requests")
    .select("id, status, item_name_requested")
    .eq("id", request_id)
    .single();

  if (reqFetchError || !existingRequest) {
    return NextResponse.json(
      { success: false, error: "Request not found." },
      { status: 404 }
    );
  }

  if (existingRequest.status !== "Pending") {
    return NextResponse.json(
      {
        success: false,
        error: `Request is already ${existingRequest.status} and cannot be processed again.`,
      },
      { status: 409 }
    );
  }

  // ── Step 2: Fetch inventory item and validate stock ─────────
  const { data: inventoryItem, error: inventoryFetchError } = await supabase
    .from("inventory")
    .select("id, item_name, available_stock, unit")
    .ilike("item_name", item_name.trim())
    .single();

  if (inventoryFetchError || !inventoryItem) {
    return NextResponse.json(
      {
        success: false,
        error: `Inventory item "${item_name}" not found. Please verify the item name matches the inventory.`,
      },
      { status: 404 }
    );
  }

  if (inventoryItem.available_stock < quantity_allocated) {
    return NextResponse.json(
      {
        success: false,
        error: `Insufficient stock. Available: ${inventoryItem.available_stock} ${inventoryItem.unit}(s), Requested: ${quantity_allocated}.`,
      },
      { status: 409 }
    );
  }

  // ── Step 3: Create the allocation record ────────────────────
  const { data: allocation, error: allocError } = await supabase
    .from("allocations")
    .insert({
      request_id,
      quantity_allocated,
      receiver_signature_marked: receiver_signature_marked ?? false,
      allocated_by: allocated_by ?? null,
      notes: notes ?? null,
    })
    .select("id, allocated_at")
    .single();

  if (allocError || !allocation) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create allocation record: " + (allocError?.message ?? "Unknown error"),
      },
      { status: 500 }
    );
  }

  // ── Step 4: Decrement available_stock ───────────────────────
  const newStock = inventoryItem.available_stock - quantity_allocated;
  const { error: stockUpdateError } = await supabase
    .from("inventory")
    .update({ available_stock: newStock })
    .eq("id", inventoryItem.id);

  if (stockUpdateError) {
    // Attempt to rollback the allocation record
    await supabase.from("allocations").delete().eq("id", allocation.id);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update inventory stock. Allocation was rolled back.",
      },
      { status: 500 }
    );
  }

  // ── Step 5: Update request status to "Allocated" ───────────
  const { error: statusUpdateError } = await supabase
    .from("requests")
    .update({ status: "Allocated" })
    .eq("id", request_id);

  if (statusUpdateError) {
    console.error(
      `[Allocations] Warning: Stock updated and allocation created (id=${allocation.id}), ` +
        `but failed to update request status: ${statusUpdateError.message}`
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Item issued successfully.",
      allocation_id: allocation.id,
      allocated_at: allocation.allocated_at,
      new_available_stock: newStock,
    },
    { status: 201 }
  );
}
