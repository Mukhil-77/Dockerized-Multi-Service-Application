import express from 'express';
import mongoose from 'mongoose';
import { authenticateUser } from './auth.js';

const router = express.Router();

// Get or create models (reuse if already defined)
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

router.post('/', authenticateUser, async (req, res) => {
  try {
    const { customer_id, items, payment_method } = req.body;

    // Validate input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Invalid or empty items array' });
    }

    if (!payment_method) {
      return res.status(400).json({ error: 'Payment method is required' });
    }

    let total_amount = 0;

    // Verify all products and calculate total
    for (const item of items) {
      if (!item.product_id || !item.quantity) {
        return res.status(400).json({ error: 'Each item must have product_id and quantity' });
      }

      const product = await Product.findById(item.product_id);

      if (!product) {
        return res.status(404).json({ error: `Product not found: ${item.product_id}` });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for product ${product.name}. Available: ${product.quantity}, Requested: ${item.quantity}` 
        });
      }

      total_amount += product.price * item.quantity;
    }

    // Create purchase
    const purchase = new Purchase({
      customer_id,
      user_id: req.user._id,
      total_amount,
      payment_method,
      payment_status: 'completed',
    });

    await purchase.save();

    // Create purchase items and update product quantities
    for (const item of items) {
      const product = await Product.findById(item.product_id);

      const purchaseItem = new PurchaseItem({
        purchase_id: purchase._id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: product.price,
        subtotal: product.price * item.quantity,
      });

      await purchaseItem.save();

      // Update product quantity
      await Product.findByIdAndUpdate(
        item.product_id,
        { quantity: product.quantity - item.quantity },
        { new: true }
      );
    }

    // Update customer total purchases
    if (customer_id) {
      const customer = await Customer.findById(customer_id);
      if (customer) {
        customer.total_purchases = (customer.total_purchases || 0) + total_amount;
        await customer.save();
      }
    }

    // Update user total sales
    const user = await User.findById(req.user._id);
    user.total_sales = (user.total_sales || 0) + total_amount;
    await user.save();

    res.json({ message: 'Purchase completed successfully', purchase });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/', authenticateUser, async (req, res) => {
  try {
    const data = await Purchase.find()
      .populate('customer_id', 'name phone')
      .populate('user_id', 'full_name')
      .sort({ created_at: -1 });

    res.json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('customer_id', 'name phone email')
      .populate('user_id', 'full_name');

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    const purchaseItems = await PurchaseItem.find({ purchase_id: purchase._id })
      .populate('product_id', 'name category');

    res.json({ ...purchase.toObject(), purchase_items: purchaseItems });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/customer/:customer_id', authenticateUser, async (req, res) => {
  try {
    const purchases = await Purchase.find({ customer_id: req.params.customer_id })
      .sort({ created_at: -1 });

    const purchasesWithItems = await Promise.all(
      purchases.map(async (purchase) => {
        const items = await PurchaseItem.find({ purchase_id: purchase._id })
          .populate('product_id', 'name');
        return { ...purchase.toObject(), purchase_items: items };
      })
    );

    res.json(purchasesWithItems);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
