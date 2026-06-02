const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const User = require('./models/User');
const Product = require('./models/Product');
const bcrypt = require('bcryptjs');

dotenv.config();

// Connect Database
connectDB().then(async () => {
  // Seed the database if empty
  const userCount = await User.countDocuments();
  const productCount = await Product.countDocuments();
  
  if (userCount === 0 && productCount === 0) {
    console.log('Seeding database...');
    
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin123',
      role: 'admin'
    });
    
    await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'User123',
      role: 'user'
    });
    
    await Product.create([
      {
        title: 'Premium Wireless Headphones',
        description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and premium sound quality.',
        price: 199.99,
        category: 'Electronics',
        stock: 50,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e5eb462ce68?w=800',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800'
        ],
        ratings: 4.5,
        numReviews: 120,
        user: adminUser._id
      },
      {
        title: 'Smart Watch Pro',
        description: 'Feature-rich smartwatch with health tracking, GPS, and water resistance.',
        price: 299.99,
        category: 'Electronics',
        stock: 30,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'
        ],
        ratings: 4.7,
        numReviews: 85,
        user: adminUser._id
      },
      {
        title: 'Durable Laptop Backpack',
        description: 'Durable, water-resistant laptop backpack with multiple compartments.',
        price: 49.99,
        category: 'Accessories',
        stock: 100,
        images: [
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'
        ],
        ratings: 4.3,
        numReviews: 60,
        user: adminUser._id
      },
      {
        title: 'Portable Bluetooth Speaker',
        description: 'Portable Bluetooth speaker with 20-hour battery and deep bass.',
        price: 79.99,
        category: 'Electronics',
        stock: 75,
        images: [
          'https://images.unsplash.com/photo-1585298723681-aa186b44d5b1?w=800'
        ],
        ratings: 4.4,
        numReviews: 95,
        user: adminUser._id
      },
      {
        title: 'Mechanical Gaming Keyboard',
        description: 'RGB backlit mechanical keyboard with tactile switches.',
        price: 129.99,
        category: 'Electronics',
        stock: 5,
        images: [
          'https://images.unsplash.com/photo-1517215372510-651829404606?w=800'
        ],
        ratings: 4.8,
        numReviews: 150,
        user: adminUser._id
      },
      {
        title: 'Ceramic Coffee Mug Set',
        description: 'Set of 4 elegant ceramic coffee mugs.',
        price: 34.99,
        category: 'Home & Garden',
        stock: 200,
        images: [
          'https://images.unsplash.com/photo-1495474472287-d4e9a177a262?w=800'
        ],
        ratings: 4.6,
        numReviews: 75,
        user: adminUser._id
      }
    ]);
    
    console.log('Database seeded successfully!');
  }
});

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));
app.use('/api/upload', require('./routes/upload'));

// Admin stats endpoint
const protect = require('./middleware/auth').protect;
const authorize = require('./middleware/auth').authorize;
const Order = require('./models/Order');
app.get('/api/admin/stats', protect, authorize('admin'), async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email');
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } });
    
    res.json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        recentOrders,
        recentUsers,
        lowStockProducts
      }
    });
  } catch (err) {
    next(err);
  }
});

// Categories endpoint
const categories = ['Electronics', 'Accessories', 'Clothing', 'Home & Garden'];
app.get('/api/categories', (req, res) => res.json({ success: true, data: categories }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
