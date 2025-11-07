import jsPDF from 'jspdf';

/**
 * Generate a professional PDF for a contract
 */
export function generateContractPDF(contract: any, customerName: string) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('CONTRACT AGREEMENT', 105, 20, { align: 'center' });
  
  // Contract details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  
  let yPos = 40;
  
  // Subject
  doc.setFont('helvetica', 'bold');
  doc.text('Subject:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(contract.subject, 50, yPos);
  yPos += 10;
  
  // Customer
  doc.setFont('helvetica', 'bold');
  doc.text('Customer:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(customerName, 50, yPos);
  yPos += 10;
  
  // Contract Value
  doc.setFont('helvetica', 'bold');
  doc.text('Contract Value:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  const value = contract.contractValue ? (contract.contractValue / 100).toFixed(2) : '0.00';
  doc.text(`$${value}`, 50, yPos);
  yPos += 10;
  
  // Start Date
  doc.setFont('helvetica', 'bold');
  doc.text('Start Date:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(contract.startDate).toLocaleDateString(), 50, yPos);
  yPos += 10;
  
  // End Date
  doc.setFont('helvetica', 'bold');
  doc.text('End Date:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  const endDate = contract.endDate ? new Date(contract.endDate).toLocaleDateString() : 'Ongoing';
  doc.text(endDate, 50, yPos);
  yPos += 20;
  
  // Description
  if (contract.description) {
    doc.setFont('helvetica', 'bold');
    doc.text('Description:', 20, yPos);
    yPos += 7;
    doc.setFont('helvetica', 'normal');
    
    // Split long text into multiple lines
    const splitText = doc.splitTextToSize(contract.description, 170);
    doc.text(splitText, 20, yPos);
    yPos += splitText.length * 7;
  }
  
  // Footer
  yPos = 270;
  doc.setFontSize(10);
  doc.setTextColor(128, 128, 128);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 105, yPos, { align: 'center' });
  
  // Download the PDF
  doc.save(`contract-${contract.id}-${contract.subject.replace(/\s+/g, '-')}.pdf`);
}

/**
 * Generate a PDF for document metadata
 */
export function generateDocumentPDF(document: any, relatedInfo?: string) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENT INFORMATION', 105, 20, { align: 'center' });
  
  // Document details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  
  let yPos = 40;
  
  // Document Name
  doc.setFont('helvetica', 'bold');
  doc.text('Document Name:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(document.name, 60, yPos);
  yPos += 10;
  
  // File Type
  doc.setFont('helvetica', 'bold');
  doc.text('File Type:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(document.fileType || 'Unknown', 60, yPos);
  yPos += 10;
  
  // File Size
  if (document.fileSize) {
    doc.setFont('helvetica', 'bold');
    doc.text('File Size:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    const fileSize = formatFileSize(document.fileSize);
    doc.text(fileSize, 60, yPos);
    yPos += 10;
  }
  
  // Related To
  if (relatedInfo) {
    doc.setFont('helvetica', 'bold');
    doc.text('Related To:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(relatedInfo, 60, yPos);
    yPos += 10;
  }
  
  // Upload Date
  doc.setFont('helvetica', 'bold');
  doc.text('Upload Date:', 20, yPos);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date(document.createdAt).toLocaleDateString(), 60, yPos);
  yPos += 10;
  
  // File Path
  doc.setFont('helvetica', 'bold');
  doc.text('File Path:', 20, yPos);
  yPos += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const splitPath = doc.splitTextToSize(document.filePath, 170);
  doc.text(splitPath, 20, yPos);
  yPos += splitPath.length * 5 + 10;
  
  // Footer
  yPos = 270;
  doc.setFontSize(10);
  doc.setTextColor(128, 128, 128);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, 105, yPos, { align: 'center' });
  
  // Download the PDF
  doc.save(`document-${document.id}-${document.name.replace(/\s+/g, '-')}.pdf`);
}

/**
 * Helper function to format file size
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
