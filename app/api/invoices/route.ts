import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const groupId = searchParams.get("group_id");
  const includeItems = searchParams.get("include_items") === "true";

  let query = `
    SELECT i.*,
      g.name as group_name,
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
    FROM invoices i
    LEFT JOIN invoice_groups g ON g.id = i.group_id
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
  `;
  const args: string[] = [];

  if (groupId) {
    query += " WHERE i.group_id = ?";
    args.push(groupId);
  }

  query += " GROUP BY i.id ORDER BY i.created_at DESC";
  const invoices = db.prepare(query).all(...args) as Record<string, unknown>[];

  if (includeItems) {
    const getItems = db.prepare("SELECT * FROM invoice_line_items WHERE invoice_id = ?");
    const withItems = invoices.map((inv) => ({
      ...inv,
      line_items: getItems.all(inv.id as string),
    }));
    return NextResponse.json(withItems);
  }

  return NextResponse.json(invoices);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { group_id, invoice_number, status, currency, issued_date, due_date, notes, line_items } =
    body;

  if (!group_id || !invoice_number?.trim() || !issued_date) {
    return NextResponse.json({ error: "group_id, invoice_number, and issued_date are required" }, { status: 400 });
  }

  const id = uuidv4();

  const insertInvoice = db.prepare(`
    INSERT INTO invoices (id, group_id, invoice_number, status, currency, issued_date, due_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertLineItem = db.prepare(`
    INSERT INTO invoice_line_items (id, invoice_id, description, quantity, unit_price)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    insertInvoice.run(
      id,
      group_id,
      invoice_number.trim(),
      status ?? "draft",
      currency ?? "USD",
      issued_date,
      due_date ?? null,
      notes?.trim() ?? ""
    );

    for (const item of line_items ?? []) {
      insertLineItem.run(uuidv4(), id, item.description, item.quantity, item.unit_price);
    }
  })();

  const invoice = db.prepare("SELECT * FROM invoices WHERE id = ?").get(id);
  const items = db.prepare("SELECT * FROM invoice_line_items WHERE invoice_id = ?").all(id);
  return NextResponse.json({ ...(invoice as object), line_items: items }, { status: 201 });
}
