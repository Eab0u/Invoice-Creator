"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/lib/types";

export default function SettingsPage() {
  const [form, setForm] = useState<Settings>({
    business_name: "",
    business_address: "",
    business_email: "",
    default_currency: "USD",
    invoice_prefix: "INV",
    invoice_counter: "0",
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => { setForm(s); setLoading(false); });
  }, []);

  function set(key: keyof Settings, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaved(true);
  }

  if (loading) return <div className="text-gray-400">Loading…</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Business info used in PDF exports</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-700">Business Information</h2>
        <Field label="Business Name">
          <input
            value={form.business_name}
            onChange={(e) => set("business_name", e.target.value)}
            className="input w-full"
            placeholder="Acme LLC"
          />
        </Field>
        <Field label="Business Address">
          <textarea
            value={form.business_address}
            onChange={(e) => set("business_address", e.target.value)}
            className="input w-full resize-none"
            rows={3}
            placeholder="123 Main St, City, Country"
          />
        </Field>
        <Field label="Business Email">
          <input
            type="email"
            value={form.business_email}
            onChange={(e) => set("business_email", e.target.value)}
            className="input w-full"
            placeholder="hello@example.com"
          />
        </Field>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="font-semibold text-gray-700">Defaults</h2>
        <Field label="Default Currency">
          <select
            value={form.default_currency}
            onChange={(e) => set("default_currency", e.target.value)}
            className="input w-full"
          >
            {["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "INR"].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Save Settings
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">Saved!</span>}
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
