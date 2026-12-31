import PDFDocument from 'pdfkit';

export const invoicePdf = (inv) => new Promise((resolve, reject) => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 50,
    info: {
      Title: `Invoice ${inv.invoiceNumber}`,
      Subject: 'GST Invoice',
      Author: 'Work Order Invoice System',
    },
  });
  const chunks = [];
  doc.on('data', (c) => chunks.push(c)).on('end', () => resolve(Buffer.concat(chunks))).on('error', reject);

  const { customerId: c, workOrderId: w } = inv;
  const pageWidth = doc.page.width;
  const left = 50;
  const right = pageWidth - 50;
  const contentWidth = right - left;
  const navy = '#172554';
  const blue = '#2563EB';
  const paleBlue = '#EFF6FF';
  const border = '#CBD5E1';
  const text = '#1E293B';
  const muted = '#64748B';
  const money = (value) => `$${Number(value || 0).toFixed(2)}`;
  const invoiceDate = inv.createdAt
    ? new Date(inv.createdAt).toLocaleDateString('en-GB')
    : new Date().toLocaleDateString('en-GB');

  doc.rect(0, 0, pageWidth, 118).fill(navy);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(26).text('INVOICE', left, 38);
  doc.font('Helvetica').fontSize(9).fillColor('#BFDBFE')
    .text('WORK ORDER INVOICE', left, 72);

  doc.font('Helvetica-Bold').fontSize(11).fillColor('#FFFFFF')
    .text(inv.invoiceNumber, left, 39, { width: contentWidth, align: 'right' });
  doc.font('Helvetica').fontSize(9).fillColor('#BFDBFE')
    .text(`Issued ${invoiceDate}`, left, 58, { width: contentWidth, align: 'right' });

  doc.fillColor(text);
  doc.roundedRect(left, 150, contentWidth / 2 - 8, 112, 6)
    .fillAndStroke('#FFFFFF', border);
  doc.roundedRect(left + contentWidth / 2 + 8, 150, contentWidth / 2 - 8, 112, 6)
    .fillAndStroke('#FFFFFF', border);

  doc.fillColor(muted).font('Helvetica-Bold').fontSize(8)
    .text('BILL TO', left + 16, 166);
  doc.fillColor(text).font('Helvetica-Bold').fontSize(12)
    .text(c.customerName || '-', left + 16, 184, { width: contentWidth / 2 - 40 });
  doc.font('Helvetica').fontSize(9).fillColor(text)
    .text(c.billingAddress || '-', left + 16, 204, { width: contentWidth / 2 - 40, lineGap: 2 })
    .text(c.email || '-', left + 16, 238, { width: contentWidth / 2 - 40 });

  const detailsX = left + contentWidth / 2 + 24;
  doc.fillColor(muted).font('Helvetica-Bold').fontSize(8)
    .text('INVOICE DETAILS', detailsX, 166);
  doc.fillColor(text).font('Helvetica').fontSize(9)
    .text('Invoice number', detailsX, 188)
    .text('Invoice date', detailsX, 208)
    .text('Work order', detailsX, 228);
  doc.font('Helvetica-Bold')
    .text(inv.invoiceNumber, detailsX + 112, 188)
    .text(invoiceDate, detailsX + 112, 208)
    .text(w.woNumber || '-', detailsX + 112, 228);

  doc.fillColor(muted).font('Helvetica-Bold').fontSize(8)
    .text('SERVICE ADDRESS', left, 286);
  doc.fillColor(text).font('Helvetica').fontSize(10)
    .text(w.serviceAddress || '-', left, 302, { width: contentWidth, lineBreak: false });

  const tableTop = 340;
  const rowHeight = 54;
  const columns = {
    description: left,
    qty: left + 300,
    rate: left + 350,
    amount: left + 410,
  };

  doc.rect(left, tableTop, contentWidth, 34).fill(navy);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9);
  doc.text('DESCRIPTION', columns.description + 10, tableTop + 12, { width: 290 });
  doc.text('QTY', columns.qty + 8, tableTop + 12, { width: 44, align: 'right' });
  doc.text('RATE', columns.rate + 4, tableTop + 12, { width: 70, align: 'right' });
  doc.text('AMOUNT', columns.amount - 8, tableTop + 12, { width: 90, align: 'right' });

  doc.rect(left, tableTop + 34, contentWidth, rowHeight).fillAndStroke('#FFFFFF', border);
  doc.fillColor(text).font('Helvetica-Bold').fontSize(10)
    .text(w.service || '-', columns.description + 10, tableTop + 48, { width: 290 });
  doc.font('Helvetica').fontSize(9).fillColor(muted)
    .text(`Quantity: ${w.quantity || 0}`, columns.description + 10, tableTop + 68, { width: 290 });
  doc.fillColor(text).fontSize(10)
    .text(String(w.quantity || 0), columns.qty + 8, tableTop + 50, { width: 44, align: 'right' })
    .text(money(w.unitPrice), columns.rate + 4, tableTop + 50, { width: 70, align: 'right' })
    .text(money(inv.subtotal), columns.amount - 8, tableTop + 50, { width: 90, align: 'right' });

  const totalsWidth = 220;
  const totalsX = right - totalsWidth;
  const totalsTop = tableTop + 108;

  doc.roundedRect(totalsX, totalsTop, totalsWidth, 126, 6)
    .fillAndStroke(paleBlue, '#DBEAFE');

  doc.fillColor(muted).font('Helvetica').fontSize(10)
    .text('Subtotal', totalsX + 16, totalsTop + 18)
    .text('GST (9%)', totalsX + 16, totalsTop + 48);
  doc.fillColor(text).font('Helvetica-Bold')
    .text(money(inv.subtotal), totalsX + 112, totalsTop + 18, { width: 92, align: 'right' })
    .text(money(inv.gst), totalsX + 112, totalsTop + 48, { width: 92, align: 'right' });

  doc.moveTo(totalsX + 16, totalsTop + 78)
    .lineTo(right - 16, totalsTop + 78)
    .stroke(border);
  doc.fillColor(navy).font('Helvetica-Bold').fontSize(12)
    .text('Grand Total', totalsX + 16, totalsTop + 94);
  doc.fillColor(blue).fontSize(14)
    .text(money(inv.grandTotal), totalsX + 112, totalsTop + 92, { width: 92, align: 'right' });

  doc.fillColor(muted).font('Helvetica').fontSize(8)
    .text('Thank you for your business.', left, 710, { width: contentWidth, align: 'center' });
  doc.moveTo(left, 730).lineTo(right, 730).stroke('#E2E8F0');
  doc.fillColor(muted).fontSize(8)
    .text('This is a computer-generated invoice.', left, 743, { width: contentWidth, align: 'center' });
  doc.end();
});
