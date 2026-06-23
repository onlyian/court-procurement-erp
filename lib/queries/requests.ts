import { createServerClient } from "@/lib/supabase/server";
import type { Request, RequestStatus } from "@/lib/types/database";

export async function getAllRequests(): Promise<Request[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .order("form_timestamp", { ascending: false });

  if (error) throw new Error(`Failed to fetch requests: ${error.message}`);
  return (data ?? []) as Request[];
}

export async function getPendingRequests(): Promise<Request[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("status", "Pending")
    .order("form_timestamp", { ascending: true }); // FIFO for Pending

  if (error) throw new Error(`Failed to fetch pending requests: ${error.message}`);
  return (data ?? []) as Request[];
}

export async function countPendingRequests(): Promise<number> {
  const supabase = createServerClient();
  const { count, error } = await supabase
    .from("requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "Pending");

  if (error) throw new Error(`Failed to count pending requests: ${error.message}`);
  return count ?? 0;
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus
): Promise<void> {
  const supabase = createServerClient();
  const { error } = await supabase
    .from("requests")
    .update({ status })
    .eq("id", requestId);

  if (error) {
    throw new Error(`Failed to update request status: ${error.message}`);
  }
}
