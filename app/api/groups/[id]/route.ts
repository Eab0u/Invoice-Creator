import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const group = db.prepare("SELECT * FROM invoice_groups WHERE id = ?").get(id);
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(group);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { name, description } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  db.prepare("UPDATE invoice_groups SET name = ?, description = ? WHERE id = ?").run(
    name.trim(),
    description?.trim() ?? "",
    id
  );
  const group = db.prepare("SELECT * FROM invoice_groups WHERE id = ?").get(id);
  return NextResponse.json(group);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.prepare("DELETE FROM invoice_groups WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
