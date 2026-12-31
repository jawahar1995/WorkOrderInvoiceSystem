import { Customer } from '../models/index.js';
export const list = async (req, res) => res.json(await Customer.find().sort('-createdAt'));
export const create = async (req, res) => res.status(201).json(await Customer.create(req.body));
export const update = async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  return res.json(customer);
};
export const remove = async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  return res.json({ message: 'Customer deleted' });
};
