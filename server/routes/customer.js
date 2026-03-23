import express from 'express';
import mongoose from 'mongoose';
import { authenticateUser } from './auth.js';

const router = express.Router();

// Customer Schema
const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
  },
  total_purchases: {
    type: Number,
    default: 0,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

const Customer = mongoose.model('Customer', customerSchema);

router.get('/', authenticateUser, async (req, res) => {
  try {
    const data = await Customer.find().sort({ name: 1 });
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const data = await Customer.findById(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/', authenticateUser, async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    const customer = new Customer({ name, phone, email });
    await customer.save();
    res.json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const { name, phone, email } = req.body;

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { name, phone, email, updated_at: new Date() },
      { new: true }
    );

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/search/phone/:phone', authenticateUser, async (req, res) => {
  try {
    const data = await Customer.findOne({ phone: req.params.phone });
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
