import { createServerClient } from "@/lib/supabase/server";
import type { QuarterlyReportRow } from "@/lib/types/database";

/**
 * Returns true calendar quarter date boundaries for a given year and quarter.
 * Q1: Jan 1 – Mar 31
 * Q2: Apr 1 – Jun 30
 * Q3: Jul 1 – Sep 30
 * Q4: Oct 1 – Dec 31
 */
function getQuarterBounds(
  year: number,
  quarter: 1 | 2 | 3 | 4
): { startDate: string; endDate: string } {
  const bounds: Record<1 | 2 | 3 | 4, { start: string; end: string }> = {
    1: { start: `${year}-01-01`, end: `${year}-03-31` },
    2: { start: `${year}-04-01`, end: `${year}-06-30` },
    3: { start: `${year}-07-01`, end: `${year}-09-30` },
    4: { start: `${year}-10-01`, end: `${year}-12-31` },
  };

  return {
    startDate: bounds[quarter].start + "T00:00:00.000Z",
    endDate: bounds[quarter].end + "T23:59:59.999Z",
  };
}

/**
 * Runs the quarterly aggregation query using Supabase RPC.
 * This calls a PostgreSQL function that JOINs requests + allocations
 * and aggregates by category and department within the specified quarter.
 */
export async function getQuarterlyReport(
  year: number,
  quarter: 1 | 2 | 3 | 4
): Promise<QuarterlyReportRow[]> {
  const supabase = createServerClient();
  const { startDate, endDate } = getQuarterBounds(year, quarter);

  const { data, error } = await supabase.rpc("get_quarterly_report", {
    p_start_date: startDate,
    p_end_date: endDate,
  });

  if (error) {
    throw new Error(`Quarterly report query failed: ${error.message}`);
  }

  return (data ?? []) as QuarterlyReportRow[];
}
