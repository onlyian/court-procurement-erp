// ============================================================
// QUARTERLY REPORT API ROUTE
// Called by QuarterlyReportClient on demand.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

const VALID_QUARTERS = [1, 2, 3, 4];

function getQuarterBounds(
  year: number,
  quarter: number
): { startDate: string; endDate: string } {
  const bounds: Record<number, { start: string; end: string }> = {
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

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const quarterParam = searchParams.get("quarter");

  const year = parseInt(yearParam ?? "", 10);
  const quarter = parseInt(quarterParam ?? "", 10);

  if (
    isNaN(year) ||
    year < 2000 ||
    year > 2100 ||
    !VALID_QUARTERS.includes(quarter)
  ) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Invalid parameters. year must be a valid year and quarter must be 1, 2, 3, or 4.",
      },
      { status: 400 }
    );
  }

  const { startDate, endDate } = getQuarterBounds(year, quarter);

  const supabase = createServerClient();
  const { data, error } = await supabase.rpc("get_quarterly_report", {
    p_start_date: startDate,
    p_end_date: endDate,
  });

  if (error) {
    console.error("[Reports API] Quarterly report RPC error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate quarterly report: " + error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { success: true, rows: data ?? [], year, quarter },
    { status: 200 }
  );
}
