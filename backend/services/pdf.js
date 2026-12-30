import PDFDocument from 'pdfkit';

export const invoicePdf = (inv) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({ margin: 50 });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c)).on('end', () => resolve(Buffer.concat(chunks))).on('error', reject);
  const { customerId: c, workOrderId: w } = inv;
  doc.fontSize(22).text('INVOICE').fontSize(11).moveDown();
  doc.text(`Invoice No: ${inv.invoiceNumber}`).text(`Date: ${inv.createdAt.toLocaleDateString('en-GB')}`).moveDown();
  doc.text(`Bill to: ${c.customerName}`).text(c.billingAddress).text(c.email).moveDown();
  doc.text(`Service address: ${w.serviceAddress}`).moveDown(2);
  doc.text(`${w.service} (${w.quantity} x $${w.unitPrice.toFixed(2)}): $${inv.subtotal.toFixed(2)}`);
  doc.text(`GST (9%): $${inv.gst.toFixed(2)}`).moveDown();
  doc.fontSize(14).text(`Grand Total: $${inv.grandTotal.toFixed(2)}`);
  doc.end();
});
