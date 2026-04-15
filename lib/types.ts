export type InvoiceStatus = "draft" | "sent" | "paid" | "void";

export interface InvoiceGroup {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface InvoiceLineItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number; // stored as cents
}

export interface Invoice {
  id: string;
  group_id: string;
  invoice_number: string;
  status: InvoiceStatus;
  currency: string;
  issued_date: string;
  due_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
  line_items?: InvoiceLineItem[];
  total_cents?: number;
  group_name?: string;
}

export interface Settings {
  business_name: string;
  business_address: string;
  business_email: string;
  default_currency: string;
  invoice_prefix: string;
  invoice_counter: string;
}

// Helper: cents → formatted string
export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function invoiceTotal(lineItems: InvoiceLineItem[]): number {
  return lineItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
}
