import nodemailer from 'nodemailer';
import { invoicePdf } from './pdf.js';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

export async function sendInvoice(inv) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT || 587);
  const recipient = inv.customerId?.email?.trim();
  const sender = SMTP_FROM || SMTP_USER;

  if (!recipient) {
    const error = new Error('Customer email address is not available');
    error.status = 400;
    throw error;
  }
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error('Email delivery is not configured. Check SMTP settings.');
    error.status = 503;
    throw error;
  }

  const customerName = inv.customerId.customerName || 'Customer';
  const serviceName = inv.workOrderId?.service || 'Service';
  const quantity = Number(inv.workOrderId?.quantity) || 0;
  const unitPrice = Number(inv.workOrderId?.unitPrice) || 0;
  const amount = Number(inv.grandTotal) || 0;
  const safeInvoiceNumber = escapeHtml(inv.invoiceNumber);
  const safeCustomerName = escapeHtml(customerName);
  const safeServiceName = escapeHtml(serviceName);

  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transport.sendMail({
    from: { name: 'Work Order Invoice System', address: sender },
    to: recipient,
    subject: `Invoice ${inv.invoiceNumber}`,
    text: [
      `Dear ${customerName},`,
      '',
      `Please find invoice ${inv.invoiceNumber} attached.`,
      `Service: ${serviceName}`,
      `Invoice total: $${amount.toFixed(2)}`,
      '',
      'Thank you for your business.',
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;color:#1e293b;line-height:1.6;max-width:600px;margin:0 auto">
        <div style="background:#172554;color:#fff;padding:22px 26px;border-radius:10px 10px 0 0">
          <div style="font-size:12px;letter-spacing:1px;color:#bfdbfe">WORK ORDER INVOICE</div>
          <h1 style="font-size:22px;margin:6px 0 0">Invoice ${safeInvoiceNumber}</h1>
        </div>
        <div style="padding:24px 26px;border:1px solid #e2e8f0;border-top:0;border-radius:0 0 10px 10px">
          <p>Dear ${safeCustomerName},</p>
          <p>Please find your invoice attached. Here is a summary for your reference:</p>
          <table style="width:100%;border-collapse:collapse;margin:18px 0">
            <tr><td style="padding:9px 0;color:#64748b;border-bottom:1px solid #e2e8f0">Service</td><td style="padding:9px 0;text-align:right;border-bottom:1px solid #e2e8f0">${safeServiceName}</td></tr>
            <tr><td style="padding:9px 0;color:#64748b;border-bottom:1px solid #e2e8f0">Quantity × rate</td><td style="padding:9px 0;text-align:right;border-bottom:1px solid #e2e8f0">${quantity} × $${unitPrice.toFixed(2)}</td></tr>
            <tr><td style="padding:12px 0 0;font-weight:bold">Invoice total</td><td style="padding:12px 0 0;text-align:right;font-size:18px;font-weight:bold;color:#2563eb">$${amount.toFixed(2)}</td></tr>
          </table>
          <p style="color:#64748b;font-size:13px">The detailed invoice is attached as a PDF.</p>
          <p>Thank you for your business.</p>
        </div>
      </div>
    `,
    attachments: [{
      filename: `${inv.invoiceNumber}.pdf`,
      content: await invoicePdf(inv),
      contentType: 'application/pdf',
    }],
  });
}
