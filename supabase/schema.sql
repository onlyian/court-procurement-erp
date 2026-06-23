-- ============================================================
-- COURT PROCUREMENT ERP — PostgreSQL Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- 1. Create Enums
CREATE TYPE request_type AS ENUM ('Department', 'Personal/Sanitary');
CREATE TYPE request_status AS ENUM ('Pending', 'Allocated', 'Denied');
CREATE TYPE inventory_category AS ENUM (
  'Office Supplies',
  'Personal/Sanitaries',
  'Furniture',
  'Technology',
  'Legal Stationery',
  'Cleaning Supplies',
  'Other'
);

-- 2. Create Inventory Table
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name TEXT NOT NULL UNIQUE,
  category inventory_category NOT NULL,
  total_stock INTEGER NOT NULL DEFAULT 0,
  available_stock INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'pcs',
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create Requests Table
CREATE TABLE requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_name TEXT NOT NULL,
  department TEXT NOT NULL,
  item_name_requested TEXT NOT NULL,
  quantity_requested INTEGER NOT NULL CHECK (quantity_requested > 0),
  request_type request_type NOT NULL,
  status request_status NOT NULL DEFAULT 'Pending',
  form_timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create Allocations Table
CREATE TABLE allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  quantity_allocated INTEGER NOT NULL CHECK (quantity_allocated > 0),
  receiver_signature_marked BOOLEAN NOT NULL DEFAULT FALSE,
  allocated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  allocated_by TEXT,
  notes TEXT
);

-- 5. Seed Initial Data
INSERT INTO inventory (item_name, category, total_stock, available_stock, unit, low_stock_threshold) VALUES
('A4 Bond Paper (Ream)', 'Office Supplies', 100, 100, 'Ream', 10),
('Ballpoint Pens (Box)', 'Office Supplies', 50, 50, 'Box', 5),
('Court Docket Folders', 'Legal Stationery', 200, 200, 'pcs', 20),
('Stapler (Heavy Duty)', 'Office Supplies', 15, 15, 'pcs', 2),
('Toilet Tissue (Pack)', 'Personal/Sanitaries', 80, 80, 'Pack', 15),
('Hand Sanitizer (500ml)', 'Personal/Sanitaries', 40, 40, 'Bottle', 10),
('Printer Toner (Black)', 'Technology', 20, 20, 'Cartridge', 5),
('Ergonomic Office Chair', 'Furniture', 10, 10, 'pcs', 2);

-- 6. Setup Row Level Security (RLS)
-- Since Next.js uses the Service Role key exclusively for database access (bypassing RLS),
-- we enable RLS and drop all public access to prevent unauthorized anon access.
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE allocations ENABLE ROW LEVEL SECURITY;

-- 7. Create Quarterly Report RPC Function
-- This function aggregates data across a specified date range.
CREATE OR REPLACE FUNCTION get_quarterly_report(
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS TABLE (
  category TEXT,
  item_name TEXT,
  total_allocated BIGINT,
  total_requests BIGINT,
  department TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    i.category::TEXT,
    i.item_name,
    COALESCE(SUM(a.quantity_allocated), 0)::BIGINT as total_allocated,
    COUNT(r.id)::BIGINT as total_requests,
    r.department
  FROM inventory i
  JOIN requests r ON LOWER(TRIM(i.item_name)) = LOWER(TRIM(r.item_name_requested))
  JOIN allocations a ON r.id = a.request_id
  WHERE r.status = 'Allocated'
    AND a.allocated_at >= p_start_date
    AND a.allocated_at <= p_end_date
  GROUP BY i.category, i.item_name, r.department
  ORDER BY i.category ASC, total_allocated DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
