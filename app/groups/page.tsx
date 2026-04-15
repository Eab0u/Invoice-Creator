"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/types";
import type { InvoiceGroup } from "@/lib/types";
import { Plus, FolderOpen, Pencil, Trash2 } from "lucide-react";

interface GroupWithStats extends InvoiceGroup {
  invoice_count: number;
  total_cents: number;
}

export default function GroupsPage() {
  const [groups, setGroups] = useState<GroupWithStats[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<GroupWithStats | null>(null);

  async function load() {
    const res = await fetch("/api/groups");
    setGroups(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this group and all its invoices?")) return;
    await fetch(`/api/groups/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoice Groups</h1>
          <p className="text-gray-500 text-sm mt-1">Organise invoices into named groups</p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowForm(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> New Group
        </button>
      </div>

      {(showForm || editTarget) && (
        <GroupForm
          initial={editTarget}
          onSaved={() => { setShowForm(false); setEditTarget(null); load(); }}
          onCancel={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}

      {groups.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-16 text-center text-gray-400">
          <FolderOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p>No groups yet. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {groups.map((g) => (
            <div
              key={g.id}
              className="bg-white rounded-xl border border-gray-200 px-6 py-4 flex items-center justify-between hover:border-indigo-200 transition-colors"
            >
              <Link href={`/groups/${g.id}`} className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{g.name}</p>
                {g.description && (
                  <p className="text-sm text-gray-500 truncate">{g.description}</p>
                )}
                <p className="text-xs text-gray-400 mt-0.5">
                  {g.invoice_count} invoice{g.invoice_count !== 1 ? "s" : ""} ·{" "}
                  {formatCurrency(g.total_cents, "USD")}
                </p>
              </Link>
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => { setShowForm(false); setEditTarget(g); }}
                  className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(g.id)}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GroupForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial: GroupWithStats | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    if (initial) {
      await fetch(`/api/groups/${initial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
    } else {
      await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
    }
    setSaving(false);
    onSaved();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-indigo-200 p-6 space-y-4"
    >
      <h3 className="font-semibold text-gray-800">{initial ? "Edit Group" : "New Group"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : initial ? "Save Changes" : "Create Group"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-gray-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
