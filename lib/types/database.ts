// ============================================================
// TYPE DEFINITIONS — Mirrors Supabase PostgreSQL schema
// ============================================================

export type RequestType = "Department" | "Personal/Sanitary";
export type RequestStatus = "Pending" | "Allocated" | "Denied";

export type InventoryCategory =
  | "Office Supplies"
  | "Personal/Sanitaries"
  | "Furniture"
  | "Technology"
  | "Legal Stationery"
  | "Cleaning Supplies"
  | "Other";

export interface InventoryItem {
  id: string;
  item_name: string;
  category: InventoryCategory;
  total_stock: number;
  available_stock: number;
  unit: string;
  low_stock_threshold: number;
  created_at: string;
  updated_at: string;
}

export interface Request {
  id: string;
  requester_name: string;
  department: string;
  item_name_requested: string;
  quantity_requested: number;
  request_type: RequestType;
  status: RequestStatus;
  form_timestamp: string;
  created_at: string;
  updated_at: string;
}

export interface Allocation {
  id: string;
  request_id: string;
  quantity_allocated: number;
  receiver_signature_marked: boolean;
  allocated_at: string;
  allocated_by?: string;
  notes?: string;
}

export interface AllocationWithRequest extends Allocation {
  requests: Request;
}

// For Quarterly Report aggregation query results
export interface QuarterlyReportRow {
  category: InventoryCategory;
  item_name: string;
  total_allocated: number;
  total_requests: number;
  department: string;
}

export interface QuarterlyReportSummary {
  quarter: 1 | 2 | 3 | 4;
  year: number;
  rows: QuarterlyReportRow[];
  total_items_distributed: number;
  total_requests_processed: number;
}
