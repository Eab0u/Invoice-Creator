import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import db from "@/lib/db";

export async function GET() {
  const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return NextResponse.json(settings);
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const update = db.prepare("UPDATE settings SET value = ? WHERE key = ?");
  for (const [key, value] of Object.entries(body)) {
    update.run(String(value), key);
  }
  const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return NextResponse.json(settings);
}
