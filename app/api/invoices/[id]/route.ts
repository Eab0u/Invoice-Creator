import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = db.prepare(`
    SELECT i.*, g.name as group_name,
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
    FROM invoices i
    LEFT JOIN invoice_groups g ON g.id = i.group_id
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
    WHERE i.id = ?
    GROUP BY i.id
  `).get(id);

  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const line_items = db.prepare("SELECT * FROM invoice_line_items WHERE invoice_id = ?").all(id);
  return NextResponse.json({ ...invoice, line_items });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { group_id, invoice_number, status, currency, issued_date, due_date, notes, line_items } = body;

  const updateInvoice = db.prepare(`
    UPDATE invoices
    SET group_id = ?, invoice_number = ?, status = ?, currency = ?,
        issued_date = ?, due_date = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const deleteItems = db.prepare("DELETE FROM invoice_line_items WHERE invoice_id = ?");
  const insertItem = db.prepare(`
    INSERT INTO invoice_line_items (id, invoice_id, description, quantity, unit_price)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    updateInvoice.run(group_id, invoice_number, status, currency, issued_date, due_date ?? null, notes ?? "", id);
    deleteItems.run(id);
    for (const item of line_items ?? []) {
      insertItem.run(uuidv4(), id, item.description, item.quantity, item.unit_price);
    }
  })();

  const invoice = db.prepare(`
    SELECT i.*, g.name as group_name,
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
    FROM invoices i
    LEFT JOIN invoice_groups g ON g.id = i.group_id
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
    WHERE i.id = ?
    GROUP BY i.id
  `).get(id);

  const items = db.prepare("SELECT * FROM invoice_line_items WHERE invoice_id = ?").all(id);
  return NextResponse.json({ ...(invoice as object), line_items: items });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.prepare("DELETE FROM invoices WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
