export const dynamic = "force-dynamic";

import { renderToBuffer } from "@react-pdf/renderer";
import db from "@/lib/db";
import { InvoiceDocument } from "@/components/InvoicePDF";
import type { Invoice, InvoiceLineItem, Settings } from "@/lib/types";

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
  `).get(id) as Invoice | undefined;

  if (!invoice) return new Response("Not found", { status: 404 });

  const line_items = db.prepare(
    "SELECT * FROM invoice_line_items WHERE invoice_id = ?"
  ).all(id) as InvoiceLineItem[];

  const settingsRows = db.prepare("SELECT key, value FROM settings").all() as {
    key: string;
    value: string;
  }[];
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value])) as Settings;

  const prefix = invoice.group_name ? `${invoice.group_name.replace(/\s+/g, "-")}-` : "";
  const fileName = `${prefix}${invoice.invoice_number}.pdf`;

  const buffer = await renderToBuffer(
    <InvoiceDocument invoice={{ ...invoice, line_items }} settings={settings} />
  );

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileName}"`,
    },
  });
}
