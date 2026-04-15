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
import type { Invoice, Settings } from "@/lib/types";
import { formatCurrency, invoiceTotal } from "@/lib/types";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    padding: 48,
    color: "#111",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  businessName: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: "#4f46e5",
    marginBottom: 4,
  },
  businessDetail: {
    fontSize: 9,
    color: "#555",
    lineHeight: 1.5,
  },
  invoiceTitle: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#1f2937",
    textAlign: "right",
  },
  invoiceMeta: {
    fontSize: 9,
    color: "#555",
    textAlign: "right",
    marginTop: 4,
    lineHeight: 1.6,
  },
  section: {
    marginBottom: 24,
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
  colQty: { flex: 1, textAlign: "right" },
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
    marginTop: 12,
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
  notes: {
    fontSize: 9,
    color: "#555",
    lineHeight: 1.6,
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

function InvoiceDocument({ invoice, settings }: { invoice: Invoice; settings: Settings }) {
  const total = invoiceTotal(invoice.line_items ?? []);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.businessName}>
              {settings.business_name || "Your Business"}
            </Text>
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

        {/* Line items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.colDesc, styles.headerText]}>Description</Text>
            <Text style={[styles.colQty, styles.headerText]}>Hours</Text>
            <Text style={[styles.colPrice, styles.headerText]}>Unit Price</Text>
            <Text style={[styles.colSubtotal, styles.headerText]}>Subtotal</Text>
          </View>
          {(invoice.line_items ?? []).map((item) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={styles.colDesc}>{item.description}</Text>
              <Text style={styles.colQty}>{item.quantity}</Text>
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
        </View>

        {/* Notes */}
        {invoice.notes ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notes}>{invoice.notes}</Text>
          </View>
        ) : null}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{settings.business_name || ""}</Text>
          <Text style={styles.footerText}>Invoice {invoice.invoice_number}</Text>
        </View>
      </Page>
    </Document>
  );
}

export default function InvoicePDF({
  invoice,
  settings,
}: {
  invoice: Invoice;
  settings: Settings;
}) {
  const fileName = `${invoice.invoice_number}.pdf`;

  return (
    <div className="space-y-4">
      <PDFDownloadLink
        document={<InvoiceDocument invoice={invoice} settings={settings} />}
        fileName={fileName}
        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Download PDF
      </PDFDownloadLink>

      <PDFViewer width="100%" height={600} className="rounded-lg border border-gray-200">
        <InvoiceDocument invoice={invoice} settings={settings} />
      </PDFViewer>
    </div>
  );
}
