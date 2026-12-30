import { Customer, WorkOrder, Invoice } from '../models/index.js';
import { round, fail } from '../services/money.js';

export const list = async (req, res) =>
  res.json(await WorkOrder.find().populate('customerId').sort('-createdAt'));

export async function create(req, res) {
  const { customerId, service, quantity, unitPrice, serviceAddress, serviceDate } = req.body;
  const customer = await Customer.findById(customerId);
  if (!customer) throw fail(400, 'Select a valid customer');
  const order = new WorkOrder({ customerId, service, quantity, unitPrice, serviceAddress, serviceDate,
    billingAddress: customer.billingAddress });
  await order.validate();
  order.totalAmount = round(order.quantity * order.unitPrice);
  res.status(201).json(await order.save());
}

export async function updateStatus(req, res) {
  const order = await WorkOrder.findById(req.params.id);
  if (!order) throw fail(404, 'Work order not found');
  if (await Invoice.exists({ workOrderId: order._id })) throw fail(409, 'Invoiced orders cannot be changed');
  order.status = req.body?.status;
  res.json(await order.save());
}
