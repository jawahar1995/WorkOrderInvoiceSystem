import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = { type: String, required: true, trim: true };
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });

export const Customer = model('Customer', new Schema({
  customerName: text,
  email: { ...text, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  phone: text, customerAddress: text, billingAddress: text,
}, { timestamps: true }));

export const WorkOrder = model('WorkOrder', new Schema({
  customerId: ref('Customer'),
  service: text,
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0.01 },
  totalAmount: Number,
  serviceAddress: text, billingAddress: String,
  serviceDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
}, { timestamps: true }));

export const Invoice = model('Invoice', new Schema({
  invoiceNumber: { type: String, unique: true },
  workOrderId: { ...ref('WorkOrder'), unique: true }, // blocks duplicates
  customerId: ref('Customer'),
  subtotal: Number, gst: Number, grandTotal: Number,
}, { timestamps: true }));

export const Counter = model('Counter', new Schema({ _id: String, seq: Number }));
