/**
 * ============================================================
 * COURT PROCUREMENT ERP — Google Apps Script Webhook
 * ============================================================
 * Instructions:
 * 1. Open your Google Sheet linked to the Google Form.
 * 2. Extensions -> Apps Script.
 * 3. Paste this entire code into Code.gs.
 * 4. Update the NEXT_JS_WEBHOOK_URL and SECRET_TOKEN.
 * 5. Add a Trigger: Run `onFormSubmitTrigger` on form submit.
 */

const CONFIG = {
  // Replace with your Vercel/production domain once deployed
  NEXT_JS_WEBHOOK_URL: "https://your-nextjs-app.com/api/webhook/court-request",
  
  // Must exactly match the WEBHOOK_SECRET in your Next.js .env.local
  SECRET_TOKEN: "your_long_random_secret_string_min_32_chars"
};

/**
 * Trigger function bound to Google Sheets "On form submit" event.
 */
function onFormSubmitTrigger(e) {
  try {
    if (!e || !e.namedValues) {
      Logger.log("Execution bypassed: No event object found. Must be run via trigger.");
      return;
    }

    const payload = extractPayload(e.namedValues);
    sendToNextJs(payload);
    
  } catch (error) {
    Logger.log("Error in onFormSubmitTrigger: " + error.toString());
  }
}

/**
 * Maps the Google Form column names (keys) to our Next.js API payload format.
 * IMPORTANT: Update the strings in namedValues['...'] to exactly match your Form Question Titles.
 */
function extractPayload(namedValues) {
  // namedValues maps the column header to an array of submitted strings.
  // Example: namedValues['Requester Name'][0]
  
  const requesterName = getValue(namedValues, "Requester Name");
  const department = getValue(namedValues, "Department");
  const itemName = getValue(namedValues, "Item Requested");
  const quantity = parseInt(getValue(namedValues, "Quantity"), 10) || 1;
  const requestType = getValue(namedValues, "Request Type");
  const timestamp = getValue(namedValues, "Timestamp");

  return {
    requester_name: requesterName,
    department: department,
    item_name_requested: itemName,
    quantity_requested: quantity,
    request_type: requestType,
    form_timestamp: convertToISO(timestamp)
  };
}

/**
 * Helper to safely extract a single value from the namedValues object.
 */
function getValue(namedValues, key) {
  if (namedValues[key] && namedValues[key].length > 0) {
    return namedValues[key][0].trim();
  }
  return "";
}

/**
 * Google Sheets timestamp is usually "M/D/YYYY H:MM:SS".
 * We convert it to a strict ISO 8601 string for PostgreSQL.
 */
function convertToISO(sheetTimestamp) {
  if (!sheetTimestamp) return new Date().toISOString();
  const d = new Date(sheetTimestamp);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/**
 * Dispatches the HTTP POST request to the Next.js API route.
 */
function sendToNextJs(payload) {
  const options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "x-webhook-secret": CONFIG.SECRET_TOKEN
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  Logger.log("Sending payload: " + JSON.stringify(payload));
  
  const response = UrlFetchApp.fetch(CONFIG.NEXT_JS_WEBHOOK_URL, options);
  
  Logger.log("Response Code: " + response.getResponseCode());
  Logger.log("Response Body: " + response.getContentText());
}
