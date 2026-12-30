import { Customer } from '../models/index.js';
export const list = async (req, res) => res.json(await Customer.find().sort('-createdAt'));
export const create = async (req, res) => res.status(201).json(await Customer.create(req.body));
