# E-Commerce Full Stack Application

A modern, production-ready full-stack e-commerce application built with the MERN stack.

## Features

### User Features
- User authentication & authorization (JWT)
- Product catalog with search & filters
- Product details page
- Shopping cart
- Checkout process
- Order history
- User profile management

### Admin Features
- Dashboard with statistics
- Product management
- Order management
- User management
- Order status updates

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React.js
- React Router
- Redux Toolkit for state management
- Tailwind CSS for styling
- React Toastify for notifications
- Axios for API calls
- Vite as build tool

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. Clone the repository
```bash
git clone <repo-url>
cd E-Commerce
```

2. Install server dependencies
```bash
cd server
npm install
```

3. Install client dependencies
```bash
cd ../client
npm install
```

### Environment Variables

Create a `.env` file in the server directory:
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```

### Running the Application

1. Start MongoDB locally or ensure your MongoDB Atlas cluster is running

2. Start the backend server (from server directory):
```bash
npm start
# or for development with nodemon (install it first: npm install -g nodemon)
nodemon server.js
```

3. Start the frontend development server (from client directory):
```bash
npm run dev
```

The frontend will be available at http://localhost:3000
The backend API will be running at http://localhost:5000

## Project Structure

```
E-Commerce/
├── server/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Auth & error handling
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API routes
│   ├── uploads/               # File uploads
│   ├── .env                   # Environment variables
│   ├── server.js              # Entry point
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── store/             # Redux store & slices
│   │   ├── utils/             # Utility functions
│   │   ├── App.jsx            # Main App component
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/logout` - Logout user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item quantity
- `DELETE /api/cart/:itemId` - Remove item from cart

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/myorders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `GET /api/orders` - Get all orders (admin only)
- `PUT /api/orders/:id` - Update order status (admin only)

### Users
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/changepassword` - Change user password
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)

## License

MIT
