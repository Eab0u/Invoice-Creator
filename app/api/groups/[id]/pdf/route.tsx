export const dynamic = "force-dynamic";

import { renderToBuffer } from "@react-pdf/renderer";
import db from "@/lib/db";
import { GroupDocument } from "@/components/GroupPDF";
import type { Invoice, InvoiceGroup, InvoiceLineItem, Settings } from "@/lib/types";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const group = db.prepare("SELECT * FROM invoice_groups WHERE id = ?").get(id) as
    | InvoiceGroup
    | undefined;
  if (!group) return new Response("Not found", { status: 404 });

  const invoices = db.prepare(`
    SELECT i.*, g.name as group_name,
      COALESCE(SUM(li.quantity * li.unit_price), 0) as total_cents
    FROM invoices i
    LEFT JOIN invoice_groups g ON g.id = i.group_id
    LEFT JOIN invoice_line_items li ON li.invoice_id = i.id
    WHERE i.group_id = ?
    GROUP BY i.id
    ORDER BY i.created_at DESC
  `).all(id) as Invoice[];

  const getItems = db.prepare("SELECT * FROM invoice_line_items WHERE invoice_id = ?");
  const invoicesWithItems: Invoice[] = invoices.map((inv) => ({
    ...inv,
    line_items: getItems.all(inv.id) as InvoiceLineItem[],
  }));

  const settingsRows = db.prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value])) as Settings;

  const fileName = `${group.name.replace(/\s+/g, "-")}-invoices.pdf`;

  const buffer = await renderToBuffer(
    <GroupDocument group={group} invoices={invoicesWithItems} settings={settings} />
  );

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName}"`,
    },
  });
}
