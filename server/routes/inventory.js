import express from 'express';
import mongoose from 'mongoose';
import { authenticateUser } from './auth.js';

const router = express.Router();

// Product Schema
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
  },
  reorder_level: {
    type: Number,
    required: true,
  },
  last_restocked: {
    type: Date,
    default: Date.now,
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

const Product = mongoose.model('Product', productSchema);

router.get('/', authenticateUser, async (req, res) => {
  try {
    const data = await Product.find().sort({ name: 1 });
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const data = await Product.findById(req.params.id);
    if (!data) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/', authenticateUser, async (req, res) => {
  try {
    const { name, category, price, quantity, reorder_level } = req.body;

    const product = new Product({
      name,
      category,
      price,
      quantity,
      reorder_level,
      last_restocked: new Date(),
    });

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const { name, category, price, quantity, reorder_level } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        price,
        quantity,
        reorder_level,
        last_restocked: new Date(),
        updated_at: new Date(),
      },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/low-stock/alert', authenticateUser, async (req, res) => {
  try {
    // Low stock threshold is 50 units
    const LOW_STOCK_THRESHOLD = 50;
    const data = await Product.find({
      quantity: { $lt: LOW_STOCK_THRESHOLD },
    }).sort({ quantity: 1 });
    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
