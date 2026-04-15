"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import InvoiceForm from "@/components/InvoiceForm";

function NewInvoiceInner() {
  const params = useSearchParams();
  const groupId = params.get("group_id") ?? undefined;
  return <InvoiceForm defaultGroupId={groupId} />;
}

export default function NewInvoicePage() {
  return (
    <Suspense>
      <NewInvoiceInner />
    </Suspense>
  );
}
