"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Invoice } from "@/lib/types";
import InvoiceForm from "@/components/InvoiceForm";

export default function EditInvoicePage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then((r) => r.json())
      .then(setInvoice);
  }, [id]);

  if (!invoice) {
    return <div className="text-gray-400">Loading…</div>;
  }

  return <InvoiceForm invoice={invoice} />;
}
