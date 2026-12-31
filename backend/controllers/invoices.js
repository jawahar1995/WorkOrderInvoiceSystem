import { WorkOrder, Invoice, Counter } from '../models/index.js';
import { totals, fail } from '../services/money.js';
import { invoicePdf } from '../services/pdf.js';
import { sendInvoice } from '../services/mail.js';

async function find(id) {
  const inv = await Invoice.findById(id).populate(['customerId', 'workOrderId']);
  if (!inv) throw fail(404, 'Invoice not found');
  return inv;
}
export const list = async (req, res) =>
  res.json(await Invoice.find().populate(['customerId', 'workOrderId']).sort('-createdAt'));
export const get = async (req, res) => res.json(await find(req.params.id));

export async function generate(req, res) {
  const order = await WorkOrder.findById(req.params.id);
  if (!order) throw fail(404, 'Work order not found');
  if (order.status !== 'Completed') throw fail(400, 'Complete the work order first');
  if (await Invoice.exists({ workOrderId: order._id })) throw fail(409, 'Invoice already exists');
  const { seq } = await Counter.findByIdAndUpdate('invoice', { $inc: { seq: 1 } }, { upsert: true, new: true });
  try {
    res.status(201).json(await Invoice.create({
      invoiceNumber: `INV-${String(seq).padStart(4, '0')}`,
      workOrderId: order._id, customerId: order.customerId, ...totals(order.totalAmount),
    }));
  } catch (e) {
    throw e.code === 11000 ? fail(409, 'Invoice already exists') : e;
  }
}
export async function pdf(req, res) {
  const inv = await find(req.params.id);
  res.attachment(`${inv.invoiceNumber}.pdf`).send(await invoicePdf(inv));
}
export async function email(req, res) {
  const inv = await find(req.params.id);
  try {
    await sendInvoice(inv);
  } catch (e) {
    if (e.status) throw e;
    console.error('Invoice email delivery failed:', e.message);
    throw fail(502, 'Invoice email could not be sent. Check SMTP settings and try again.');
  }
  res.json({ message: `Invoice sent to ${inv.customerId.email}` });
}
