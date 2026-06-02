const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const bcrypt = require('bcryptjs');

dotenv.config();

const products = [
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
    numReviews: 120
  },
  {
    title: 'Smart Watch Pro',
    description: 'Feature-rich smartwatch with health tracking, GPS, and water resistance.',
    price: 299.99,
    category: 'Electronics',
    stock: 30,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
      'https://images.unsplash.com/photo-1517336714731-48968945c91d?w=800'
    ],
    ratings: 4.7,
    numReviews: 85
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
    numReviews: 60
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
    numReviews: 95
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
    numReviews: 150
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
    numReviews: 75
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    await Cart.deleteMany();
    console.log('Existing data cleared!');

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin123',
      role: 'admin'
    });

    const regularUser = await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'User123',
      role: 'user'
    });

    const createdProducts = await Product.create(
      products.map(p => ({ ...p, user: adminUser._id }))
    );

    console.log('Database seeded!');
    console.log(`Users created: ${adminUser.email}, ${regularUser.email}`);
    console.log(`Products created: ${createdProducts.length}`);
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
