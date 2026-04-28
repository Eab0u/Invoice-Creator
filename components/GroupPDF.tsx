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
    padding: 40,
    color: "#111",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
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
  groupName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#1f2937",
    textAlign: "right",
  },
  groupSub: {
    fontSize: 9,
    color: "#6b7280",
    textAlign: "right",
    marginTop: 2,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    marginBottom: 14,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    padding: "5 8",
    borderBottomWidth: 1,
    borderBottomColor: "#d1d5db",
  },
  invoiceGroupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#eef2ff",
    padding: "5 8",
    marginTop: 10,
  },
  invoiceGroupLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: "#3730a3",
  },
  invoiceGroupMeta: {
    fontSize: 8,
    color: "#6b7280",
  },
  tableRow: {
    flexDirection: "row",
    padding: "4 8",
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  colInvoice: { flex: 1.2, fontSize: 8, color: "#9ca3af" },
  colDesc: { flex: 3.5 },
  colHours: { flex: 0.8, textAlign: "right" },
  colPrice: { flex: 1.2, textAlign: "right" },
  colSubtotal: { flex: 1.2, textAlign: "right" },
  headerText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: "#6b7280",
  },
  invoiceTotalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: "4 8",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  invoiceTotalLabel: {
    fontSize: 9,
    color: "#6b7280",
    marginRight: 16,
  },
  invoiceTotalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: "#374151",
    width: 70,
    textAlign: "right",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 2,
    borderTopColor: "#4f46e5",
  },
  grandTotalLabel: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginRight: 16,
  },
  grandTotalValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 14,
    color: "#4f46e5",
    width: 80,
    textAlign: "right",
  },
  summaryBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f9fafb",
    padding: "6 10",
    borderRadius: 4,
    marginBottom: 14,
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 8,
    color: "#6b7280",
    marginBottom: 2,
  },
  summaryValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    color: "#111",
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 6,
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
      <Page size="A4" style={styles.page}>
        {/* Header */}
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
            <Text style={styles.groupName}>{group.name}</Text>
            <Text style={styles.groupSub}>Invoice Summary · {invoices.length} invoice{invoices.length !== 1 ? "s" : ""}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Quick-stats bar */}
        <View style={styles.summaryBar}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Invoiced</Text>
            <Text style={styles.summaryValue}>{formatCurrency(grandTotal, currency)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Paid</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalPaid, currency)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Outstanding</Text>
            <Text style={styles.summaryValue}>{formatCurrency(grandTotal - totalPaid, currency)}</Text>
          </View>
        </View>

        {/* Column headers */}
        <View style={styles.tableHeader}>
          <Text style={[styles.colDesc, styles.headerText]}>Description</Text>
          <Text style={[styles.colHours, styles.headerText]}>Hours</Text>
          <Text style={[styles.colPrice, styles.headerText]}>Unit Price</Text>
          <Text style={[styles.colSubtotal, styles.headerText]}>Subtotal</Text>
        </View>

        {/* One section per invoice */}
        {invoices.map((invoice) => {
          const total = invoiceTotal(invoice.line_items ?? []);
          return (
            <View key={invoice.id}>
              {/* Invoice sub-header */}
              <View style={styles.invoiceGroupHeader}>
                <Text style={styles.invoiceGroupLabel}>
                  {invoice.invoice_number}  ·  {invoice.status.toUpperCase()}
                </Text>
                <Text style={styles.invoiceGroupMeta}>
                  Issued {invoice.issued_date}{invoice.due_date ? `  ·  Due ${invoice.due_date}` : ""}
                </Text>
              </View>

              {/* Line items */}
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

              {/* Per-invoice total */}
              <View style={styles.invoiceTotalRow}>
                <Text style={styles.invoiceTotalLabel}>Invoice Total</Text>
                <Text style={styles.invoiceTotalValue}>{formatCurrency(total, invoice.currency)}</Text>
              </View>
            </View>
          );
        })}

        {/* Grand total */}
        <View style={styles.grandTotalRow}>
          <Text style={styles.grandTotalLabel}>Grand Total</Text>
          <Text style={styles.grandTotalValue}>{formatCurrency(grandTotal, currency)}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{group.name}</Text>
          <Text style={styles.footerText}>{settings.business_name || ""}</Text>
        </View>
      </Page>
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
