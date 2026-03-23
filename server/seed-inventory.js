import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI environment variable');
  process.exit(1);
}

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

const sampleProducts = [
  // Vegetables
  {
    name: 'Tomato',
    category: 'Vegetables',
    price: 50,
    quantity: 150,
    reorder_level: 50,
  },
  {
    name: 'Onion',
    category: 'Vegetables',
    price: 40,
    quantity: 200,
    reorder_level: 60,
  },
  {
    name: 'Potato',
    category: 'Vegetables',
    price: 30,
    quantity: 300,
    reorder_level: 100,
  },
  {
    name: 'Carrot',
    category: 'Vegetables',
    price: 45,
    quantity: 120,
    reorder_level: 40,
  },
  {
    name: 'Cabbage',
    category: 'Vegetables',
    price: 35,
    quantity: 100,
    reorder_level: 30,
  },

  // Fruits
  {
    name: 'Apple',
    category: 'Fruits',
    price: 80,
    quantity: 80,
    reorder_level: 30,
  },
  {
    name: 'Banana',
    category: 'Fruits',
    price: 40,
    quantity: 150,
    reorder_level: 50,
  },
  {
    name: 'Orange',
    category: 'Fruits',
    price: 60,
    quantity: 100,
    reorder_level: 40,
  },
  {
    name: 'Mango',
    category: 'Fruits',
    price: 120,
    quantity: 50,
    reorder_level: 20,
  },
  {
    name: 'Grapes',
    category: 'Fruits',
    price: 150,
    quantity: 40,
    reorder_level: 15,
  },

  // Dairy
  {
    name: 'Milk',
    category: 'Dairy',
    price: 50,
    quantity: 200,
    reorder_level: 80,
  },
  {
    name: 'Yogurt',
    category: 'Dairy',
    price: 60,
    quantity: 100,
    reorder_level: 40,
  },
  {
    name: 'Cheese',
    category: 'Dairy',
    price: 200,
    quantity: 50,
    reorder_level: 20,
  },
  {
    name: 'Butter',
    category: 'Dairy',
    price: 250,
    quantity: 60,
    reorder_level: 25,
  },
  {
    name: 'Bread',
    category: 'Dairy',
    price: 40,
    quantity: 180,
    reorder_level: 70,
  },

  // Beverages
  {
    name: 'Orange Juice',
    category: 'Beverages',
    price: 80,
    quantity: 120,
    reorder_level: 50,
  },
  {
    name: 'Soft Drink (2L)',
    category: 'Beverages',
    price: 120,
    quantity: 90,
    reorder_level: 40,
  },
  {
    name: 'Mineral Water (1L)',
    category: 'Beverages',
    price: 20,
    quantity: 500,
    reorder_level: 200,
  },
  {
    name: 'Tea',
    category: 'Beverages',
    price: 150,
    quantity: 70,
    reorder_level: 30,
  },
  {
    name: 'Coffee',
    category: 'Beverages',
    price: 250,
    quantity: 60,
    reorder_level: 25,
  },

  // Snacks
  {
    name: 'Chips',
    category: 'Snacks',
    price: 50,
    quantity: 200,
    reorder_level: 80,
  },
  {
    name: 'Biscuits',
    category: 'Snacks',
    price: 40,
    quantity: 180,
    reorder_level: 70,
  },
  {
    name: 'Chocolate',
    category: 'Snacks',
    price: 80,
    quantity: 140,
    reorder_level: 50,
  },
  {
    name: 'Nuts Mix',
    category: 'Snacks',
    price: 200,
    quantity: 50,
    reorder_level: 20,
  },
  {
    name: 'Popcorn',
    category: 'Snacks',
    price: 60,
    quantity: 100,
    reorder_level: 40,
  },

  // Grains & Staples
  {
    name: 'Rice (5kg)',
    category: 'Grains & Staples',
    price: 350,
    quantity: 40,
    reorder_level: 15,
  },
  {
    name: 'Flour (1kg)',
    category: 'Grains & Staples',
    price: 80,
    quantity: 120,
    reorder_level: 50,
  },
  {
    name: 'Sugar (1kg)',
    category: 'Grains & Staples',
    price: 50,
    quantity: 100,
    reorder_level: 40,
  },
  {
    name: 'Oil (1L)',
    category: 'Grains & Staples',
    price: 180,
    quantity: 80,
    reorder_level: 30,
  },
  {
    name: 'Salt (1kg)',
    category: 'Grains & Staples',
    price: 30,
    quantity: 150,
    reorder_level: 60,
  },
];

async function seedInventory() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('✓ Cleared existing products');

    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log(`✓ Successfully seeded ${sampleProducts.length} products`);

    // Display summary by category
    const categories = await Product.distinct('category');
    console.log('\n✓ Products by category:');
    for (const category of categories) {
      const count = await Product.countDocuments({ category });
      console.log(`  - ${category}: ${count} products`);
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
}

seedInventory();
