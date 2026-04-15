"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Invoice, InvoiceGroup, InvoiceLineItem, InvoiceStatus, Settings } from "@/lib/types";
// Settings is used for the default currency fetch
import { formatCurrency, invoiceTotal } from "@/lib/types";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const STATUSES: InvoiceStatus[] = ["draft", "sent", "paid", "void"];
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "INR"];

interface LineItemRow {
  id: string;
  description: string;
  quantity: string;
  unit_price_display: string; // dollars, for input
}

function rowToLineItem(row: LineItemRow): InvoiceLineItem {
  return {
    id: row.id,
    invoice_id: "",
    description: row.description,
    quantity: parseFloat(row.quantity) || 0,
    unit_price: Math.round((parseFloat(row.unit_price_display) || 0) * 100),
  };
}

export default function InvoiceForm({
  invoice,
  defaultGroupId,
}: {
  invoice?: Invoice;
  defaultGroupId?: string;
}) {
  const router = useRouter();
  const isEdit = !!invoice;

  const [groups, setGroups] = useState<InvoiceGroup[]>([]);

  const [groupId, setGroupId] = useState(invoice?.group_id ?? defaultGroupId ?? "");
  const [invoiceNumber, setInvoiceNumber] = useState(invoice?.invoice_number ?? "");
  const [status, setStatus] = useState<InvoiceStatus>(invoice?.status ?? "draft");
  const [currency, setCurrency] = useState(invoice?.currency ?? "USD");
  const [issuedDate, setIssuedDate] = useState(invoice?.issued_date ?? today());
  const [dueDate, setDueDate] = useState(invoice?.due_date ?? "");
  const [notes, setNotes] = useState(invoice?.notes ?? "");

  const [lineItems, setLineItems] = useState<LineItemRow[]>(
    invoice?.line_items?.length
      ? invoice.line_items.map((li) => ({
          id: li.id,
          description: li.description,
          quantity: String(li.quantity),
          unit_price_display: (li.unit_price / 100).toFixed(2),
        }))
      : [emptyRow()]
  );

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/groups").then((r) => r.json()).then(setGroups);
    if (!isEdit) {
      fetch("/api/settings")
        .then((r) => r.json())
        .then((s: Settings) => setCurrency(s.default_currency ?? "USD"));
    }
  }, [isEdit]);

  const total = invoiceTotal(lineItems.map(rowToLineItem));

  function addRow() {
    setLineItems((prev) => [...prev, emptyRow()]);
  }

  function removeRow(id: string) {
    setLineItems((prev) => prev.filter((r) => r.id !== id));
  }

  function updateRow(id: string, field: keyof LineItemRow, value: string) {
    setLineItems((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      group_id: groupId,
      invoice_number: invoiceNumber,
      status,
      currency,
      issued_date: issuedDate,
      due_date: dueDate || null,
      notes,
      line_items: lineItems.map(rowToLineItem),
    };

    const url = isEdit ? `/api/invoices/${invoice!.id}` : "/api/invoices";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const saved = await res.json();
    setSaving(false);
    router.push(`/invoices/${saved.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">{isEdit ? "Edit Invoice" : "New Invoice"}</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-700">Details</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Group *">
            <select
              required
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="input w-full"
            >
              <option value="">Select a group…</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </Field>

          <Field label="Invoice Number *">
            <input
              required
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="input w-full"
            />
          </Field>

          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)} className="input w-full">
              {STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">{s}</option>
              ))}
            </select>
          </Field>

          <Field label="Currency">
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input w-full">
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>

          <Field label="Issued Date *">
            <input
              required
              type="date"
              value={issuedDate}
              onChange={(e) => setIssuedDate(e.target.value)}
              className="input w-full"
            />
          </Field>

          <Field label="Due Date">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input w-full"
            />
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="input w-full resize-none"
          />
        </Field>
      </div>

      {/* Line items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-700">Line Items</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="pb-2 pr-3 font-medium w-full">Description</th>
                <th className="pb-2 px-3 font-medium whitespace-nowrap">Hours</th>
                <th className="pb-2 px-3 font-medium whitespace-nowrap">Unit Price</th>
                <th className="pb-2 pl-3 font-medium text-right whitespace-nowrap">Subtotal</th>
                <th className="pb-2 w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lineItems.map((row) => {
                const subtotal = (parseFloat(row.quantity) || 0) * (parseFloat(row.unit_price_display) || 0);
                return (
                  <tr key={row.id}>
                    <td className="py-2 pr-3">
                      <input
                        required
                        value={row.description}
                        onChange={(e) => updateRow(row.id, "description", e.target.value)}
                        placeholder="Description…"
                        className="input w-full"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.quantity}
                        onChange={(e) => updateRow(row.id, "quantity", e.target.value)}
                        className="input w-20"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.unit_price_display}
                        onChange={(e) => updateRow(row.id, "unit_price_display", e.target.value)}
                        className="input w-28"
                      />
                    </td>
                    <td className="py-2 pl-3 text-right font-medium whitespace-nowrap">
                      {formatCurrency(Math.round(subtotal * 100), currency)}
                    </td>
                    <td className="py-2 pl-2">
                      {lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
        >
          <Plus size={15} /> Add Line Item
        </button>

        <div className="flex justify-end border-t border-gray-100 pt-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Total</p>
            <p className="text-2xl font-bold">{formatCurrency(total, currency)}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Invoice"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-300 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}

function emptyRow(): LineItemRow {
  return { id: uuidv4(), description: "", quantity: "1", unit_price_display: "" };
}

function today() {
  return new Date().toISOString().split("T")[0];
}
