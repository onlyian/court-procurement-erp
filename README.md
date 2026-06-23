# Court Procurement ERP ⚖️

A fully-featured, modern Web Application tailored for the Court Procurement Department. It digitizes the process of receiving, tracking, and allocating stock (such as Office Supplies, Legal Stationery, and Sanitary items) requested by various court departments.

![Procurement Dashboard Preview](https://via.placeholder.com/1200x600.png?text=Court+Procurement+Dashboard) *(Replace with actual screenshot)*

## 📖 Table of Contents
- [Overview](#overview)
- [Workflow](#workflow)
- [Tech Stack](#tech-stack)
- [For Users (Procurement Officers)](#for-users-procurement-officers)
- [For Developers](#for-developers)
  - [Prerequisites](#prerequisites)
  - [Local Setup](#local-setup)
  - [Supabase Setup](#supabase-setup)
  - [Google Forms Webhook Setup](#google-forms-webhook-setup)

---

## 🎯 Overview

Historically, procurement requests are handled via paper trails or disjointed spreadsheets. This ERP centralizes the workflow:
1. **Departmental Users** submit requests via a Google Form.
2. **The System** intercepts these via an Apps Script Webhook and logs them securely into a Supabase PostgreSQL database.
3. **The Procurement Officer** manages these requests through a Next.js dashboard, monitors real-time inventory levels, and allocates stock automatically.

## 🔄 Workflow

1. **Request Phase**: A staff member fills out the standard Google Form asking for specific items.
2. **Webhook Phase**: The Google Form triggers a hidden Google Apps Script, firing a secure POST request to the Next.js API.
3. **Dashboard Phase**: The Procurement Officer sees the new request listed as "Pending" in the ERP.
4. **Allocation Phase**: The Officer clicks "Issue Item", verifying physical signature handoffs. The system atomically decrements the "Available Stock" in the master inventory and marks the request as "Allocated".
5. **Reporting**: The system generates print-ready Quarterly Reports detailing allocation distribution across departments.

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router, React 19)
- **Styling**: Tailwind CSS & shadcn/ui
- **Database / Auth**: Supabase (PostgreSQL)
- **Data Visualization**: Recharts
- **Integrations**: Google Forms & Google Apps Script (Webhook)

---

## 👔 For Users (Procurement Officers)

Once deployed, access the Procurement Portal via your web browser. 
- **Dashboard**: View high-level metrics, stock status, and a breakdown of which departments are consuming the most resources.
- **Requests Manager**: This is your inbox. Click **Issue Item** on any pending request. The system will automatically check if you have enough stock.
- **Inventory Master**: Add new items to the system or update stock thresholds. If an item falls below its threshold, the system flags it as "Low Stock".
- **Reports**: Use the Quarterly Reports tab to export CSVs or print visual breakdowns for auditing purposes.

---

## 💻 For Developers

### Prerequisites
- Node.js 18+
- A Supabase Account
- A Google Account (for Forms/Sheets)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/court-procurement-erp.git
   cd court-procurement-erp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

   # Generate a random 32+ char string for webhook security
   WEBHOOK_SECRET=your_super_secret_webhook_token
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

### Supabase Setup

1. Create a new project on [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy the entire contents of the `supabase/schema.sql` file provided in this repository and run it. This will create the necessary tables (`inventory`, `requests`, `allocations`) and Row Level Security policies.

### Google Forms Webhook Setup

To bridge Google Forms to the Next.js API:
1. Create a Google Form matching the specific exact fields required (Requester Name, Department, Item Requested, Quantity, Request Type).
2. Link the Form to a Google Sheet.
3. Open the Google Sheet, go to **Extensions > Apps Script**.
4. Paste the code from `google-apps-script/Code.gs` into the editor.
5. Update the `NEXT_JS_WEBHOOK_URL` in the script to point to your live deployment url (e.g., `https://your-domain.vercel.app/api/webhook/court-request`).
6. Update the `SECRET_TOKEN` in the script to exactly match the `WEBHOOK_SECRET` in your `.env.local` file.
7. Save, then go to **Triggers** (clock icon on the left) and add a trigger:
   - Function: `onFormSubmitTrigger`
   - Event Source: `From spreadsheet`
   - Event Type: `On form submit`
8. Grant Google the necessary permissions to run the script.

---
*Built for efficiency and transparency in Court Procurement.*
