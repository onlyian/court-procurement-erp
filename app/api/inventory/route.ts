import { NextResponse } from "next/server";
import { createInventoryItem, updateInventoryItem } from "@/lib/queries/inventory";
import { z } from "zod";

// Basic validation schema for inventory items
const inventorySchema = z.object({
  item_name: z.string().min(1, "Item name is required"),
  category: z.enum([
    "Office Supplies",
    "Personal/Sanitaries",
    "Furniture",
    "Technology",
    "Legal Stationery",
    "Cleaning Supplies",
    "Other",
  ]),
  total_stock: z.number().int().min(0, "Total stock must be at least 0"),
  available_stock: z.number().int().min(0, "Available stock must be at least 0"),
  unit: z.string().min(1, "Unit is required"),
  low_stock_threshold: z.number().int().min(0, "Threshold must be at least 0"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = inventorySchema.parse(body);

    const newItem = await createInventoryItem(validatedData);
    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: any) {
    console.error("Failed to create inventory item:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Inventory Item ID is required for updating" }, { status: 400 });
    }

    // Partial validation for updates
    const validatedData = inventorySchema.partial().parse(updates);

    const updatedItem = await updateInventoryItem(id, validatedData);
    return NextResponse.json({ success: true, item: updatedItem }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to update inventory item:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
