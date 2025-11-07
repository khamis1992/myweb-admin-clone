import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface LineItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface InvoiceData {
  number: string;
  date: string;
  dueDate?: string;
  status: string;
  customerName: string;
  customerEmail?: string;
  customerAddress?: string;
  subtotal: number;
  totalTax: number;
  discountTotal?: number;
  adjustment?: number;
  total: number;
  lineItems: LineItem[];
  clientNote?: string;
  terms?: string;
  currency?: string;
}

interface EstimateData {
  number: string;
  date: string;
  expiryDate?: string;
  status: string;
  customerName: string;
  customerEmail?: string;
  customerAddress?: string;
  subtotal: number;
  totalTax: number;
  discountTotal?: number;
  adjustment?: number;
  total: number;
  lineItems: LineItem[];
  clientNote?: string;
  terms?: string;
  currency?: string;
}

/**
 * Format currency from cents to dollars
 */
function formatCurrency(cents: number, currency: string = 'USD'): string {
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency;
  return `${symbol}${(cents / 100).toFixed(2)}`;
}

/**
 * Format date to readable string
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Generate PDF for invoice
 */
export function generateInvoicePDF(invoice: InvoiceData): Buffer {
  const doc = new jsPDF();
  const currency = invoice.currency || 'USD';
  
  // Company Header
  doc.setFontSize(24);
  doc.setTextColor(44, 62, 80);
  doc.text('INVOICE', 20, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(127, 140, 141);
  doc.text('MyWeb Admin Clone', 20, 32);
  doc.text('Business Management System', 20, 37);
  
  // Invoice Details Box
  doc.setFillColor(240, 240, 240);
  doc.rect(120, 15, 70, 30, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(44, 62, 80);
  doc.text(`Invoice #: ${invoice.number}`, 125, 22);
  doc.text(`Date: ${formatDate(invoice.date)}`, 125, 28);
  if (invoice.dueDate) {
    doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, 125, 34);
  }
  doc.text(`Status: ${invoice.status}`, 125, 40);
  
  // Customer Information
  doc.setFontSize(12);
  doc.setTextColor(44, 62, 80);
  doc.text('Bill To:', 20, 55);
  
  doc.setFontSize(10);
  doc.text(invoice.customerName, 20, 62);
  if (invoice.customerEmail) {
    doc.text(invoice.customerEmail, 20, 67);
  }
  if (invoice.customerAddress) {
    doc.text(invoice.customerAddress, 20, 72);
  }
  
  // Line Items Table
  const tableStartY = invoice.customerAddress ? 85 : 80;
  
  const tableData = invoice.lineItems.map(item => [
    item.description,
    item.quantity.toString(),
    formatCurrency(item.rate, currency),
    formatCurrency(item.amount, currency)
  ]);
  
  autoTable(doc, {
    startY: tableStartY,
    head: [['Description', 'Quantity', 'Rate', 'Amount']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [52, 73, 94],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    styles: {
      fontSize: 9,
      cellPadding: 5
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right' }
    }
  });
  
  // Financial Summary
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  const summaryX = 130;
  
  doc.setFontSize(10);
  doc.text('Subtotal:', summaryX, finalY);
  doc.text(formatCurrency(invoice.subtotal, currency), 180, finalY, { align: 'right' });
  
  if (invoice.totalTax && invoice.totalTax > 0) {
    doc.text('Tax:', summaryX, finalY + 6);
    doc.text(formatCurrency(invoice.totalTax, currency), 180, finalY + 6, { align: 'right' });
  }
  
  let currentY = finalY + 6;
  if (invoice.totalTax && invoice.totalTax > 0) {
    currentY += 6;
  }
  
  if (invoice.discountTotal && invoice.discountTotal > 0) {
    doc.setTextColor(231, 76, 60);
    doc.text('Discount:', summaryX, currentY);
    doc.text(`-${formatCurrency(invoice.discountTotal, currency)}`, 180, currentY, { align: 'right' });
    doc.setTextColor(44, 62, 80);
    currentY += 6;
  }
  
  if (invoice.adjustment && invoice.adjustment !== 0) {
    doc.text('Adjustment:', summaryX, currentY);
    doc.text(formatCurrency(invoice.adjustment, currency), 180, currentY, { align: 'right' });
    currentY += 6;
  }
  
  // Total
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.setDrawColor(52, 73, 94);
  doc.line(summaryX, currentY + 2, 180, currentY + 2);
  doc.text('Total:', summaryX, currentY + 10);
  doc.text(formatCurrency(invoice.total, currency), 180, currentY + 10, { align: 'right' });
  doc.setFont(undefined, 'normal');
  
  // Notes and Terms
  let notesY = currentY + 20;
  
  if (invoice.clientNote) {
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Notes:', 20, notesY);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    const noteLines = doc.splitTextToSize(invoice.clientNote, 170);
    doc.text(noteLines, 20, notesY + 5);
    notesY += 5 + (noteLines.length * 5);
  }
  
  if (invoice.terms) {
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Terms & Conditions:', 20, notesY + 5);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    const termLines = doc.splitTextToSize(invoice.terms, 170);
    doc.text(termLines, 20, notesY + 10);
  }
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(127, 140, 141);
  doc.text('Thank you for your business!', 105, 280, { align: 'center' });
  doc.text('Generated by MyWeb Admin Clone', 105, 285, { align: 'center' });
  
  return Buffer.from(doc.output('arraybuffer'));
}

/**
 * Generate PDF for estimate
 */
export function generateEstimatePDF(estimate: EstimateData): Buffer {
  const doc = new jsPDF();
  const currency = estimate.currency || 'USD';
  
  // Company Header
  doc.setFontSize(24);
  doc.setTextColor(52, 152, 219);
  doc.text('ESTIMATE', 20, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(127, 140, 141);
  doc.text('MyWeb Admin Clone', 20, 32);
  doc.text('Business Management System', 20, 37);
  
  // Estimate Details Box
  doc.setFillColor(240, 240, 240);
  doc.rect(120, 15, 70, 30, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(44, 62, 80);
  doc.text(`Estimate #: ${estimate.number}`, 125, 22);
  doc.text(`Date: ${formatDate(estimate.date)}`, 125, 28);
  if (estimate.expiryDate) {
    doc.text(`Valid Until: ${formatDate(estimate.expiryDate)}`, 125, 34);
  }
  doc.text(`Status: ${estimate.status}`, 125, 40);
  
  // Customer Information
  doc.setFontSize(12);
  doc.setTextColor(44, 62, 80);
  doc.text('Prepared For:', 20, 55);
  
  doc.setFontSize(10);
  doc.text(estimate.customerName, 20, 62);
  if (estimate.customerEmail) {
    doc.text(estimate.customerEmail, 20, 67);
  }
  if (estimate.customerAddress) {
    doc.text(estimate.customerAddress, 20, 72);
  }
  
  // Line Items Table
  const tableStartY = estimate.customerAddress ? 85 : 80;
  
  const tableData = estimate.lineItems.map(item => [
    item.description,
    item.quantity.toString(),
    formatCurrency(item.rate, currency),
    formatCurrency(item.amount, currency)
  ]);
  
  autoTable(doc, {
    startY: tableStartY,
    head: [['Description', 'Quantity', 'Rate', 'Amount']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [52, 152, 219],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    styles: {
      fontSize: 9,
      cellPadding: 5
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right' }
    }
  });
  
  // Financial Summary
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  const summaryX = 130;
  
  doc.setFontSize(10);
  doc.text('Subtotal:', summaryX, finalY);
  doc.text(formatCurrency(estimate.subtotal, currency), 180, finalY, { align: 'right' });
  
  if (estimate.totalTax && estimate.totalTax > 0) {
    doc.text('Tax:', summaryX, finalY + 6);
    doc.text(formatCurrency(estimate.totalTax, currency), 180, finalY + 6, { align: 'right' });
  }
  
  let currentY = finalY + 6;
  if (estimate.totalTax && estimate.totalTax > 0) {
    currentY += 6;
  }
  
  if (estimate.discountTotal && estimate.discountTotal > 0) {
    doc.setTextColor(231, 76, 60);
    doc.text('Discount:', summaryX, currentY);
    doc.text(`-${formatCurrency(estimate.discountTotal, currency)}`, 180, currentY, { align: 'right' });
    doc.setTextColor(44, 62, 80);
    currentY += 6;
  }
  
  if (estimate.adjustment && estimate.adjustment !== 0) {
    doc.text('Adjustment:', summaryX, currentY);
    doc.text(formatCurrency(estimate.adjustment, currency), 180, currentY, { align: 'right' });
    currentY += 6;
  }
  
  // Total
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.setDrawColor(52, 152, 219);
  doc.line(summaryX, currentY + 2, 180, currentY + 2);
  doc.text('Total:', summaryX, currentY + 10);
  doc.text(formatCurrency(estimate.total, currency), 180, currentY + 10, { align: 'right' });
  doc.setFont(undefined, 'normal');
  
  // Notes and Terms
  let notesY = currentY + 20;
  
  if (estimate.clientNote) {
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Notes:', 20, notesY);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    const noteLines = doc.splitTextToSize(estimate.clientNote, 170);
    doc.text(noteLines, 20, notesY + 5);
    notesY += 5 + (noteLines.length * 5);
  }
  
  if (estimate.terms) {
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Terms & Conditions:', 20, notesY + 5);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    const termLines = doc.splitTextToSize(estimate.terms, 170);
    doc.text(termLines, 20, notesY + 10);
  }
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(127, 140, 141);
  doc.text('This estimate is valid until the expiry date mentioned above.', 105, 280, { align: 'center' });
  doc.text('Generated by MyWeb Admin Clone', 105, 285, { align: 'center' });
  
  return Buffer.from(doc.output('arraybuffer'));
}
