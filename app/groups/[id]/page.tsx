"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { formatCurrency } from "@/lib/types";
import type { Invoice, InvoiceGroup, InvoiceStatus, Settings } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import { Plus, ArrowLeft, FileDown } from "lucide-react";

const GroupPDF = dynamic(() => import("@/components/GroupPDF"), { ssr: false });

const STATUS_FILTERS: { label: string; value: InvoiceStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Paid", value: "paid" },
  { label: "Void", value: "void" },
];

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [group, setGroup] = useState<InvoiceGroup | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [filter, setFilter] = useState<InvoiceStatus | "all">("all");
  const [showPDF, setShowPDF] = useState(false);
  const [pdfInvoices, setPdfInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    fetch(`/api/groups/${id}`).then((r) => r.json()).then(setGroup);
    fetch(`/api/invoices?group_id=${id}`).then((r) => r.json()).then(setInvoices);
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, [id]);

  async function handleExportGroup() {
    // Fetch invoices with full line items for PDF generation
    const res = await fetch(`/api/invoices?group_id=${id}&include_items=true`);
    const full = await res.json();
    setPdfInvoices(full);
    setShowPDF(true);
  }

  const filtered = filter === "all" ? invoices : invoices.filter((i) => i.status === filter);

  const total = invoices.reduce((s, i) => s + (i.total_cents ?? 0), 0);
  const paid = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + (i.total_cents ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{group?.name ?? "…"}</h1>
          {group?.description && <p className="text-gray-500 text-sm">{group.description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {invoices.length > 0 && (
            <button
              onClick={handleExportGroup}
              className="flex items-center gap-2 border border-gray-300 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              <FileDown size={15} /> {showPDF ? "Refresh PDF" : "Export Group PDF"}
            </button>
          )}
          <Link
            href={`/invoices/new?group_id=${id}`}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} /> New Invoice
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Total Invoiced</p>
          <p className="text-xl font-bold">{formatCurrency(total, "USD")}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Paid</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(paid, "USD")}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-500">Outstanding</p>
          <p className="text-xl font-bold text-yellow-600">{formatCurrency(total - paid, "USD")}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === value
                ? "bg-indigo-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Invoice list */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <p>No invoices {filter !== "all" ? `with status "${filter}"` : "in this group"} yet.</p>
          <Link
            href={`/invoices/new?group_id=${id}`}
            className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
          >
            Create one →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {filtered.map((inv) => (
            <Link
              key={inv.id}
              href={`/invoices/${inv.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
            >
              <div>
                <p className="font-medium text-sm">{inv.invoice_number}</p>
                <p className="text-xs text-gray-400">Issued: {inv.issued_date}</p>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge status={inv.status} />
                <span className="text-sm font-semibold">
                  {formatCurrency(inv.total_cents ?? 0, inv.currency)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Group PDF export */}
      {showPDF && group && settings && pdfInvoices.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-700 mb-4">Group PDF</h2>
          <GroupPDF group={group} invoices={pdfInvoices} settings={settings} />
        </div>
      )}
    </div>
  );
}
