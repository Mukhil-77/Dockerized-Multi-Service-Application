import express from 'express';
import mongoose from 'mongoose';
import { authenticateUser } from './auth.js';

const router = express.Router();

// Get or create Purchase model (reuse if already defined)
const Purchase = mongoose.models.Purchase || mongoose.model('Purchase', new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  total_amount: { type: Number, required: true },
  payment_method: { type: String, enum: ['cash', 'card', 'upi', 'wallet'], required: true },
  payment_status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
}));

router.get('/methods', authenticateUser, async (req, res) => {
  try {
    const methods = ['cash', 'card', 'upi', 'wallet'];
    res.json(methods);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/validate', authenticateUser, async (req, res) => {
  try {
    const { amount, payment_method } = req.body;

    if (amount <= 0) {
      throw new Error('Invalid amount');
    }

    const validMethods = ['cash', 'card', 'upi', 'wallet'];
    if (!validMethods.includes(payment_method)) {
      throw new Error('Invalid payment method');
    }

    res.json({ valid: true, message: 'Payment validated successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/history', authenticateUser, async (req, res) => {
  try {
    const data = await Purchase.find()
      .select('id total_amount payment_method payment_status created_at')
      .populate('customer_id', 'name phone')
      .sort({ created_at: -1 })
      .limit(50);

    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
