"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/types";
import type { Invoice } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import { FolderOpen, FileText, DollarSign, TrendingUp } from "lucide-react";

interface DashboardData {
  totals: {
    total_invoiced: number;
    total_paid: number;
    total_outstanding: number;
    invoice_count: number;
    group_count: number;
  };
  recent: Invoice[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const currency = "USD";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Overview of all your invoices</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Invoiced"
          value={data ? formatCurrency(data.totals.total_invoiced, currency) : "—"}
          icon={<DollarSign size={20} className="text-indigo-500" />}
          bg="bg-indigo-50"
        />
        <StatCard
          label="Paid"
          value={data ? formatCurrency(data.totals.total_paid, currency) : "—"}
          icon={<TrendingUp size={20} className="text-green-500" />}
          bg="bg-green-50"
        />
        <StatCard
          label="Outstanding"
          value={data ? formatCurrency(data.totals.total_outstanding, currency) : "—"}
          icon={<FileText size={20} className="text-yellow-500" />}
          bg="bg-yellow-50"
        />
        <StatCard
          label="Groups"
          value={data ? String(data.totals.group_count) : "—"}
          icon={<FolderOpen size={20} className="text-blue-500" />}
          bg="bg-blue-50"
        />
      </div>

      {/* Recent invoices */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Invoices</h2>
          <Link href="/groups" className="text-sm text-indigo-600 hover:underline">
            View all groups →
          </Link>
        </div>

        {!data || data.recent.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            <p>No invoices yet.</p>
            <Link
              href="/invoices/new"
              className="mt-3 inline-block text-sm text-indigo-600 hover:underline"
            >
              Create your first invoice →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {data.recent.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-sm">{inv.invoice_number}</p>
                  <p className="text-xs text-gray-500">{inv.group_name}</p>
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
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  bg,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}
