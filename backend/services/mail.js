import nodemailer from 'nodemailer';
import { invoicePdf } from './pdf.js';

export async function sendInvoice(inv) {
  console.log("sendInvoice", inv);
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT), auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transport.sendMail({
    from: SMTP_USER, to: inv.customerId.email,
    subject: `Invoice ${inv.invoiceNumber}`,
    text: `Dear ${inv.customerId.customerName}, your invoice is attached.`,
    attachments: [{ filename: `${inv.invoiceNumber}.pdf`, content: await invoicePdf(inv) }],
  });
}
