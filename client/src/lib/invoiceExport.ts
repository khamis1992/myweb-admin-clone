import jsPDF from 'jspdf';
import Papa from 'papaparse';

interface Invoice {
  id: number;
  number: string;
  customerId: number;
  customerName?: string;
  date: Date | string;
  dueDate: Date | string | null;
  status: string | null;
  subtotal: number | null;
  total: number | null;
  currency: string | null;
  terms: string | null;
  clientNote: string | null;
}

export function exportInvoiceToPDF(invoice: Invoice) {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(20);
  doc.text('INVOICE', 105, 20, { align: 'center' });
  
  // Add invoice details
  doc.setFontSize(12);
  doc.text(`Invoice #: ${invoice.number}`, 20, 40);
  doc.text(`Customer: ${invoice.customerName || 'N/A'}`, 20, 50);
  doc.text(`Date: ${formatDate(invoice.date)}`, 20, 60);
  doc.text(`Due Date: ${invoice.dueDate ? formatDate(invoice.dueDate) : 'N/A'}`, 20, 70);
  doc.text(`Status: ${invoice.status || 'N/A'}`, 20, 80);
  
  // Add financial details
  doc.text(`Subtotal: ${formatCurrency(invoice.subtotal || 0, invoice.currency)}`, 20, 100);
  doc.text(`Total: ${formatCurrency(invoice.total || 0, invoice.currency)}`, 20, 110);
  
  // Add notes if available
  if (invoice.clientNote) {
    doc.setFontSize(10);
    doc.text('Notes:', 20, 130);
    doc.text(invoice.clientNote, 20, 140, { maxWidth: 170 });
  }
  
  // Add footer
  doc.setFontSize(8);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 105, 280, { align: 'center' });
  
  // Save the PDF
  doc.save(`invoice-${invoice.number}.pdf`);
}

export function exportInvoicesToCSV(invoices: Invoice[]) {
  const csvData = invoices.map(invoice => ({
    'Invoice Number': invoice.number,
    'Customer': invoice.customerName || 'N/A',
    'Date': formatDate(invoice.date),
    'Due Date': invoice.dueDate ? formatDate(invoice.dueDate) : 'N/A',
    'Status': invoice.status || 'N/A',
    'Subtotal': invoice.subtotal || 0,
    'Total': invoice.total || 0,
    'Currency': invoice.currency || 'USD',
    'Notes': invoice.clientNote || '',
  }));
  
  const csv = Papa.unparse(csvData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `invoices-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCurrency(amount: number, currency?: string | null): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
  }).format(amount);
}
