import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";

export async function GET() {
  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_invoiced,
      COALESCE(SUM(CASE WHEN i.status = 'paid' THEN li.quantity * li.unit_price ELSE 0 END), 0) as total_paid,
      COALESCE(SUM(CASE WHEN i.status IN ('draft','sent') THEN li.quantity * li.unit_price ELSE 0 END), 0) as total_outstanding,
      COUNT(DISTINCT i.id) as invoice_count,
      COUNT(DISTINCT i.group_id) as group_count
    FROM invoices i
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
  `).get();

  const recent = db.prepare(`
    SELECT i.*, g.name as group_name,
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
    FROM invoices i
    LEFT JOIN invoice_groups g ON g.id = i.group_id
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
    GROUP BY i.id
    ORDER BY i.created_at DESC
    LIMIT 5
  `).all();

  return NextResponse.json({ totals, recent });
}
