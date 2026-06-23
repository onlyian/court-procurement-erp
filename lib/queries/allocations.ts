import { createServerClient } from "@/lib/supabase/server";
import type { Allocation } from "@/lib/types/database";

export interface CreateAllocationInput {
  request_id: string;
  quantity_allocated: number;
  receiver_signature_marked: boolean;
  allocated_by?: string;
  notes?: string;
}

export async function createAllocation(
  input: CreateAllocationInput
): Promise<Allocation> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("allocations")
    .insert({
      request_id: input.request_id,
      quantity_allocated: input.quantity_allocated,
      receiver_signature_marked: input.receiver_signature_marked,
      allocated_by: input.allocated_by ?? null,
      notes: input.notes ?? null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create allocation record: ${error.message}`);
  }

  return data as Allocation;
}
