import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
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

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  full_name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'staff'],
    default: 'staff',
  },
  total_sales: {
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

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@supermarket.com' });
    
    if (adminExists) {
      console.log('Admin user already exists. Skipping seed.');
      await mongoose.connection.close();
      return;
    }

    // Create default admin user
    const adminUser = new User({
      email: 'admin@supermarket.com',
      password: 'Admin@1234',
      full_name: 'Admin User',
      role: 'admin',
    });

    await adminUser.save();
    console.log('✓ Default admin user created successfully');
    console.log('  Email: admin@supermarket.com');
    console.log('  Password: Admin@1234');

    // Create default staff user
    const staffUser = new User({
      email: 'staff@supermarket.com',
      password: 'Staff@1234',
      full_name: 'Staff Member',
      role: 'staff',
    });

    await staffUser.save();
    console.log('✓ Default staff user created successfully');
    console.log('  Email: staff@supermarket.com');
    console.log('  Password: Staff@1234');

    console.log('\n✓ Database seeding completed');
    await mongoose.connection.close();
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
}

seedDatabase();
