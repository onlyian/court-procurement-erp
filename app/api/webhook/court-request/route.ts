// ============================================================
// COURT PROCUREMENT ERP — Webhook API Route
// File: app/api/webhook/court-request/route.ts
// Handles incoming POST requests from Google Apps Script.
// Uses Supabase SERVICE ROLE key — server-side only.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// ─────────────────────────────────────────────────────────────
// Supabase server-side client (service role — bypasses RLS)
// NEVER expose service role key to the browser.
// ─────────────────────────────────────────────────────────────
function getSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      "Missing Supabase environment variables: " +
        "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set."
    );
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// ─────────────────────────────────────────────────────────────
// TYPE DEFINITIONS
// ─────────────────────────────────────────────────────────────
type RequestType = "Department" | "Personal/Sanitary";
type RequestStatus = "Pending" | "Allocated" | "Denied";

interface WebhookPayload {
  requester_name: string;
  department: string;
  item_name_requested: string;
  quantity_requested: number;
  request_type: RequestType;
  form_timestamp: string; // ISO 8601
}

interface RequestInsert {
  requester_name: string;
  department: string;
  item_name_requested: string;
  quantity_requested: number;
  request_type: RequestType;
  status: RequestStatus;
  form_timestamp: string;
}

// ─────────────────────────────────────────────────────────────
// VALIDATION HELPERS
// ─────────────────────────────────────────────────────────────
const VALID_REQUEST_TYPES: RequestType[] = ["Department", "Personal/Sanitary"];

function isValidRequestType(value: unknown): value is RequestType {
  return typeof value === "string" && VALID_REQUEST_TYPES.includes(value as RequestType);
}

function isValidISOTimestamp(value: unknown): boolean {
  if (typeof value !== "string" || value.trim() === "") return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

/**
 * Validates the entire incoming payload and returns either a
 * typed payload or an array of validation error messages.
 */
function validatePayload(
  body: unknown
): { valid: true; data: WebhookPayload } | { valid: false; errors: string[] } {
  const errors: string[] = [];

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object."] };
  }

  const b = body as Record<string, unknown>;

  if (!isNonEmptyString(b.requester_name)) {
    errors.push("requester_name: must be a non-empty string.");
  }
  if (!isNonEmptyString(b.department)) {
    errors.push("department: must be a non-empty string.");
  }
  if (!isNonEmptyString(b.item_name_requested)) {
    errors.push("item_name_requested: must be a non-empty string.");
  }
  if (!isPositiveInteger(b.quantity_requested)) {
    errors.push(
      "quantity_requested: must be a positive integer. Got: " +
        JSON.stringify(b.quantity_requested)
    );
  }
  if (!isValidRequestType(b.request_type)) {
    errors.push(
      `request_type: must be one of ${JSON.stringify(VALID_REQUEST_TYPES)}. Got: ` +
        JSON.stringify(b.request_type)
    );
  }
  if (!isValidISOTimestamp(b.form_timestamp)) {
    errors.push(
      "form_timestamp: must be a valid ISO 8601 timestamp string. Got: " +
        JSON.stringify(b.form_timestamp)
    );
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      requester_name: (b.requester_name as string).trim(),
      department: (b.department as string).trim(),
      item_name_requested: (b.item_name_requested as string).trim(),
      quantity_requested: b.quantity_requested as number,
      request_type: b.request_type as RequestType,
      form_timestamp: (b.form_timestamp as string).trim(),
    },
  };
}

// ─────────────────────────────────────────────────────────────
// WEBHOOK SECRET VERIFICATION
// ─────────────────────────────────────────────────────────────
function verifyWebhookSecret(request: NextRequest): boolean {
  const expectedSecret = process.env.WEBHOOK_SECRET;
  const incomingSecret = request.headers.get("x-webhook-secret");

  if (!expectedSecret) {
    console.error("[Webhook] WEBHOOK_SECRET environment variable is not set. Blocking request.");
    return false;
  }

  return incomingSecret === expectedSecret;
}

// ─────────────────────────────────────────────────────────────
// POST HANDLER
// ─────────────────────────────────────────────────────────────
export async function POST(request: NextRequest): Promise<NextResponse> {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  console.log(`[Webhook ${requestId}] Incoming POST to /api/webhook/court-request`);

  // ── Step 1: Verify webhook secret ──────────────────────────
  if (!verifyWebhookSecret(request)) {
    console.warn(`[Webhook ${requestId}] Unauthorized: invalid or missing x-webhook-secret`);
    return NextResponse.json(
      { success: false, error: "Unauthorized: invalid webhook secret." },
      { status: 401 }
    );
  }

  // ── Step 2: Parse request body ─────────────────────────────
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (parseError) {
    console.error(`[Webhook ${requestId}] Failed to parse JSON body:`, parseError);
    return NextResponse.json(
      {
        success: false,
        error: "Invalid JSON body. Ensure Content-Type is application/json.",
      },
      { status: 400 }
    );
  }

  console.log(`[Webhook ${requestId}] Raw payload:`, JSON.stringify(rawBody));

  // ── Step 3: Validate payload fields ────────────────────────
  const validation = validatePayload(rawBody);
  if (!validation.valid) {
    console.warn(`[Webhook ${requestId}] Validation failed:`, validation.errors);
    return NextResponse.json(
      {
        success: false,
        error: "Payload validation failed.",
        validation_errors: validation.errors,
      },
      { status: 422 }
    );
  }

  const payload = validation.data;

  // ── Step 4: Insert into Supabase ───────────────────────────
  let supabase;
  try {
    supabase = getSupabaseServerClient();
  } catch (envError) {
    console.error(`[Webhook ${requestId}] Supabase client init error:`, envError);
    return NextResponse.json(
      { success: false, error: "Internal server configuration error." },
      { status: 500 }
    );
  }

  const insertData: RequestInsert = {
    requester_name: payload.requester_name,
    department: payload.department,
    item_name_requested: payload.item_name_requested,
    quantity_requested: payload.quantity_requested,
    request_type: payload.request_type,
    status: "Pending",
    form_timestamp: payload.form_timestamp,
  };

  const { data: insertedRow, error: dbError } = await supabase
    .from("requests")
    .insert(insertData)
    .select("id, status, created_at")
    .single();

  if (dbError) {
    console.error(`[Webhook ${requestId}] Supabase insert error:`, {
      code: dbError.code,
      message: dbError.message,
      details: dbError.details,
      hint: dbError.hint,
    });
    return NextResponse.json(
      {
        success: false,
        error: "Database insert failed. Please retry.",
        db_error_code: dbError.code,
      },
      { status: 500 }
    );
  }

  const duration = Date.now() - startTime;
  console.log(
    `[Webhook ${requestId}] Request inserted successfully. ` +
      `DB id=${insertedRow.id} | Duration=${duration}ms`
  );

  return NextResponse.json(
    {
      success: true,
      message: "Procurement request received and recorded.",
      request_id: insertedRow.id,
      status: insertedRow.status,
      created_at: insertedRow.created_at,
    },
    { status: 201 }
  );
}

// ─────────────────────────────────────────────────────────────
// Reject all other HTTP methods
// ─────────────────────────────────────────────────────────────
export function GET(): NextResponse {
  return NextResponse.json(
    { error: "Method Not Allowed. This endpoint only accepts POST requests." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
