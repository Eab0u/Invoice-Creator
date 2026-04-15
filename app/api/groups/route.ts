import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function GET() {
  const groups = db
    .prepare(
      `SELECT g.*,
        COUNT(i.id) as invoice_count,
        COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
       FROM invoice_groups g
       LEFT JOIN invoices i ON i.group_id = g.id
       LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
       GROUP BY g.id
       ORDER BY g.created_at DESC`
    )
    .all();
  return NextResponse.json(groups);
}

export async function POST(req: Request) {
  const { name, description } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const id = uuidv4();
  db.prepare("INSERT INTO invoice_groups (id, name, description) VALUES (?, ?, ?)").run(
    id,
    name.trim(),
    description?.trim() ?? ""
  );
  const group = db.prepare("SELECT * FROM invoice_groups WHERE id = ?").get(id);
  return NextResponse.json(group, { status: 201 });
}
