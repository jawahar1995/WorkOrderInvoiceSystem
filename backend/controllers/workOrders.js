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

  if (req.body?.status && Object.keys(req.body).length === 1) {
    order.status = req.body.status;
  } else {
    const { customerId, service, quantity, unitPrice, serviceAddress, serviceDate } = req.body;
    const customer = await Customer.findById(customerId);
    if (!customer) throw fail(400, 'Select a valid customer');

    order.customerId = customerId;
    order.service = service;
    order.quantity = quantity;
    order.unitPrice = unitPrice;
    order.serviceAddress = serviceAddress;
    order.serviceDate = serviceDate;
    order.billingAddress = customer.billingAddress;
    await order.validate();
    order.totalAmount = round(order.quantity * order.unitPrice);
  }

  res.json(await order.save());
}

export async function remove(req, res) {
  const order = await WorkOrder.findById(req.params.id);
  if (!order) throw fail(404, 'Work order not found');
  if (await Invoice.exists({ workOrderId: order._id })) {
    throw fail(409, 'Invoiced work orders cannot be deleted');
  }
  await WorkOrder.findByIdAndDelete(req.params.id);
  res.json({ message: 'Work order deleted' });
}
