import express from 'express';
import mongoose from 'mongoose';
import { authenticateUser, requireAdmin } from './auth.js';

const router = express.Router();

const Product = mongoose.models.Product || mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 0 },
  reorder_level: { type: Number, required: true },
  last_restocked: { type: Date, default: Date.now },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
}));

const Customer = mongoose.models.Customer || mongoose.model('Customer', new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String },
  total_purchases: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
}));

const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  full_name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
  total_sales: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
}));

const Purchase = mongoose.models.Purchase || mongoose.model('Purchase', new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  total_amount: { type: Number, required: true },
  payment_method: { type: String, enum: ['cash', 'card', 'upi', 'wallet'], required: true },
  payment_status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
}));

const PurchaseItem = mongoose.models.PurchaseItem || mongoose.model('PurchaseItem', new mongoose.Schema({
  purchase_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Purchase', required: true },
  product_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  price_at_purchase: { type: Number, required: true },
  subtotal: { type: Number, required: true },
  created_at: { type: Date, default: Date.now },
}));

router.get('/low-stock', authenticateUser, requireAdmin, async (req, res) => {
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

router.get('/unsold-products', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const allProducts = await Product.find({});
    const purchasedProductIds = await PurchaseItem.distinct('product_id');

    const unsold = allProducts.filter(
      (p) => !purchasedProductIds.some((id) => id.toString() === p._id.toString())
    );

    res.json(unsold);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/top-customers', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const data = await Customer.find({})
      .sort({ total_purchases: -1 })
      .limit(10);

    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/top-sellers', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const data = await User.find({})
      .select('-password')
      .sort({ total_sales: -1 })
      .limit(10);

    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/sales-summary', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const purchases = await Purchase.find({}).select('total_amount created_at');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = purchases
      .filter((p) => new Date(p.created_at) >= today)
      .reduce((sum, p) => sum + p.total_amount, 0);

    const totalSales = purchases.reduce((sum, p) => sum + p.total_amount, 0);

    res.json({
      today: todaySales,
      total: totalSales,
      transactions: purchases.length,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
