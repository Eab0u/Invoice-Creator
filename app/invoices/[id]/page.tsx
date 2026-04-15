"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { Invoice, InvoiceStatus, Settings } from "@/lib/types";
import { formatCurrency, invoiceTotal } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import { ArrowLeft, Pencil, Trash2, FileDown } from "lucide-react";

const InvoicePDF = dynamic(() => import("@/components/InvoicePDF"), { ssr: false });

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "void"];

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showPDF, setShowPDF] = useState(false);

  useEffect(() => {
    fetch(`/api/invoices/${id}`).then((r) => r.json()).then(setInvoice);
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, [id]);

  async function handleStatusChange(newStatus: InvoiceStatus) {
    if (!invoice) return;
    const res = await fetch(`/api/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...invoice, status: newStatus, line_items: invoice.line_items }),
    });
    setInvoice(await res.json());
  }

  async function handleDelete() {
    if (!confirm("Delete this invoice?")) return;
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    router.push(invoice?.group_id ? `/groups/${invoice.group_id}` : "/");
  }

  if (!invoice) return <div className="text-gray-400">Loading…</div>;

  const total = invoiceTotal(invoice.line_items ?? []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{invoice.invoice_number}</h1>
          <p className="text-sm text-gray-500">{invoice.group_name}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPDF((v) => !v)}
            className="flex items-center gap-2 border border-gray-300 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <FileDown size={15} /> {showPDF ? "Hide PDF" : "Export PDF"}
          </button>
          <Link
            href={`/invoices/${id}/edit`}
            className="flex items-center gap-2 border border-gray-300 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Pencil size={15} /> Edit
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
          >
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      {/* Status changer */}
      <div className="bg-white rounded-xl border border-gray-200 px-6 py-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-500 font-medium">Status:</span>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => handleStatusChange(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
              invoice.status === s
                ? "bg-indigo-600 text-white"
                : "border border-gray-200 text-gray-500 hover:bg-gray-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Invoice info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <InfoRow label="Invoice Number" value={invoice.invoice_number} />
          <InfoRow label="Status" value={<StatusBadge status={invoice.status} />} />
          <InfoRow label="Issued Date" value={invoice.issued_date} />
          <InfoRow label="Due Date" value={invoice.due_date ?? "—"} />
          <InfoRow label="Currency" value={invoice.currency} />
          <InfoRow label="Group" value={invoice.group_name ?? "—"} />
        </div>
        {invoice.notes && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-500 mb-1">Notes</p>
            <p className="text-sm whitespace-pre-wrap">{invoice.notes}</p>
          </div>
        )}
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Line Items</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
              <th className="pb-2 font-medium">Description</th>
              <th className="pb-2 font-medium text-right">Hours</th>
              <th className="pb-2 font-medium text-right">Unit Price</th>
              <th className="pb-2 font-medium text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(invoice.line_items ?? []).map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 pr-4">{item.description}</td>
                <td className="py-2.5 text-right">{item.quantity}</td>
                <td className="py-2.5 text-right">
                  {formatCurrency(item.unit_price, invoice.currency)}
                </td>
                <td className="py-2.5 text-right font-medium">
                  {formatCurrency(item.quantity * item.unit_price, invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-200">
              <td colSpan={3} className="pt-3 text-right text-sm font-semibold text-gray-600">
                Total
              </td>
              <td className="pt-3 text-right text-xl font-bold">
                {formatCurrency(total, invoice.currency)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* PDF Preview */}
      {showPDF && settings && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-700 mb-4">PDF Preview</h2>
          <InvoicePDF invoice={invoice} settings={settings} />
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
