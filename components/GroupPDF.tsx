"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFDownloadLink,
  PDFViewer,
} from "@react-pdf/renderer";
import type { Invoice, InvoiceGroup, Settings } from "@/lib/types";
import { formatCurrency, invoiceTotal } from "@/lib/types";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 48,
    color: "#111",
  },
  // Cover page
  coverPage: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 48,
    color: "#111",
    justifyContent: "center",
  },
  coverTitle: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: "#4f46e5",
    marginBottom: 8,
  },
  coverGroupName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#1f2937",
    marginBottom: 24,
  },
  coverMeta: {
    fontSize: 10,
    color: "#555",
    lineHeight: 1.8,
  },
  coverDivider: {
    borderBottomWidth: 2,
    borderBottomColor: "#e5e7eb",
    marginVertical: 24,
  },
  coverSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  coverSummaryLabel: { fontSize: 10, color: "#6b7280" },
  coverSummaryValue: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  // Per-invoice header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  businessName: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#4f46e5",
    marginBottom: 3,
  },
  businessDetail: {
    fontSize: 9,
    color: "#555",
    lineHeight: 1.5,
  },
  invoiceTitle: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#1f2937",
    textAlign: "right",
  },
  invoiceMeta: {
    fontSize: 9,
    color: "#555",
    textAlign: "right",
    marginTop: 3,
    lineHeight: 1.6,
  },
  statusBadge: {
    marginTop: 4,
    alignSelf: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: "#e0e7ff",
  },
  statusText: {
    fontSize: 9,
    color: "#4338ca",
    fontFamily: "Helvetica-Bold",
    textTransform: "capitalize",
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    padding: "6 8",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tableRow: {
    flexDirection: "row",
    padding: "6 8",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  colDesc: { flex: 3 },
  colHours: { flex: 1, textAlign: "right" },
  colPrice: { flex: 1.5, textAlign: "right" },
  colSubtotal: { flex: 1.5, textAlign: "right" },
  headerText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: "#6b7280",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
    marginBottom: 4,
  },
  totalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginRight: 24,
  },
  totalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
    color: "#4f46e5",
  },
  notes: {
    fontSize: 9,
    color: "#555",
    lineHeight: 1.6,
    marginTop: 8,
  },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 48,
    right: 48,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 8,
    color: "#9ca3af",
  },
});

function GroupDocument({
  group,
  invoices,
  settings,
}: {
  group: InvoiceGroup;
  invoices: Invoice[];
  settings: Settings;
}) {
  const grandTotal = invoices.reduce((s, inv) => s + invoiceTotal(inv.line_items ?? []), 0);
  const totalPaid = invoices
    .filter((i) => i.status === "paid")
    .reduce((s, inv) => s + invoiceTotal(inv.line_items ?? []), 0);
  const currency = invoices[0]?.currency ?? "USD";

  return (
    <Document>
      {/* Cover / summary page */}
      <Page size="A4" style={styles.coverPage}>
        <Text style={styles.coverTitle}>{settings.business_name || "Invoice Summary"}</Text>
        <Text style={styles.coverGroupName}>{group.name}</Text>
        {settings.business_address ? (
          <Text style={styles.businessDetail}>{settings.business_address}</Text>
        ) : null}
        {settings.business_email ? (
          <Text style={styles.businessDetail}>{settings.business_email}</Text>
        ) : null}

        <View style={styles.coverDivider} />

        <View style={styles.coverSummaryRow}>
          <Text style={styles.coverSummaryLabel}>Total Invoices</Text>
          <Text style={styles.coverSummaryValue}>{invoices.length}</Text>
        </View>
        <View style={styles.coverSummaryRow}>
          <Text style={styles.coverSummaryLabel}>Total Invoiced</Text>
          <Text style={styles.coverSummaryValue}>{formatCurrency(grandTotal, currency)}</Text>
        </View>
        <View style={styles.coverSummaryRow}>
          <Text style={styles.coverSummaryLabel}>Total Paid</Text>
          <Text style={styles.coverSummaryValue}>{formatCurrency(totalPaid, currency)}</Text>
        </View>
        <View style={styles.coverSummaryRow}>
          <Text style={styles.coverSummaryLabel}>Outstanding</Text>
          <Text style={styles.coverSummaryValue}>{formatCurrency(grandTotal - totalPaid, currency)}</Text>
        </View>

        <View style={styles.coverDivider} />

        {/* Invoice index */}
        {invoices.map((inv) => (
          <View key={inv.id} style={styles.coverSummaryRow}>
            <Text style={styles.coverSummaryLabel}>{inv.invoice_number} — {inv.issued_date}</Text>
            <Text style={styles.coverSummaryValue}>
              {formatCurrency(invoiceTotal(inv.line_items ?? []), inv.currency)}
            </Text>
          </View>
        ))}
      </Page>

      {/* One page per invoice */}
      {invoices.map((invoice) => {
        const total = invoiceTotal(invoice.line_items ?? []);
        return (
          <Page key={invoice.id} size="A4" style={styles.page}>
            <View style={styles.header}>
              <View>
                <Text style={styles.businessName}>{settings.business_name || "Your Business"}</Text>
                {settings.business_address ? (
                  <Text style={styles.businessDetail}>{settings.business_address}</Text>
                ) : null}
                {settings.business_email ? (
                  <Text style={styles.businessDetail}>{settings.business_email}</Text>
                ) : null}
              </View>
              <View>
                <Text style={styles.invoiceTitle}>INVOICE</Text>
                <Text style={styles.invoiceMeta}>
                  {invoice.invoice_number}{"\n"}
                  Issued: {invoice.issued_date}{"\n"}
                  {invoice.due_date ? `Due: ${invoice.due_date}\n` : ""}
                </Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{invoice.status}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Items</Text>
            <View style={styles.tableHeader}>
              <Text style={[styles.colDesc, styles.headerText]}>Description</Text>
              <Text style={[styles.colHours, styles.headerText]}>Hours</Text>
              <Text style={[styles.colPrice, styles.headerText]}>Unit Price</Text>
              <Text style={[styles.colSubtotal, styles.headerText]}>Subtotal</Text>
            </View>
            {(invoice.line_items ?? []).map((item) => (
              <View key={item.id} style={styles.tableRow}>
                <Text style={styles.colDesc}>{item.description}</Text>
                <Text style={styles.colHours}>{item.quantity}</Text>
                <Text style={styles.colPrice}>{formatCurrency(item.unit_price, invoice.currency)}</Text>
                <Text style={styles.colSubtotal}>
                  {formatCurrency(item.quantity * item.unit_price, invoice.currency)}
                </Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatCurrency(total, invoice.currency)}</Text>
            </View>

            {invoice.notes ? (
              <Text style={styles.notes}>{invoice.notes}</Text>
            ) : null}

            <View style={styles.footer}>
              <Text style={styles.footerText}>{group.name}</Text>
              <Text style={styles.footerText}>Invoice {invoice.invoice_number}</Text>
            </View>
          </Page>
        );
      })}
    </Document>
  );
}

export default function GroupPDF({
  group,
  invoices,
  settings,
}: {
  group: InvoiceGroup;
  invoices: Invoice[];
  settings: Settings;
}) {
  const fileName = `${group.name.replace(/\s+/g, "-")}-invoices.pdf`;

  return (
    <div className="space-y-4">
      <PDFDownloadLink
        document={<GroupDocument group={group} invoices={invoices} settings={settings} />}
        fileName={fileName}
        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Download Group PDF
      </PDFDownloadLink>

      <PDFViewer width="100%" height={700} className="rounded-lg border border-gray-200">
        <GroupDocument group={group} invoices={invoices} settings={settings} />
      </PDFViewer>
    </div>
  );
}
