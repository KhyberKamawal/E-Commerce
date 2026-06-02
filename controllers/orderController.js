const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, contactNumber } = req.body;
    const cart = await Cart.findOne({ user: req.user.id }).populate('products.product');

    if (!cart || cart.products.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    let totalAmount = 0;
    for (const item of cart.products) {
      if (item.product) {
        totalAmount += item.product.price * item.quantity;
      }
    }

    const order = await Order.create({
      user: req.user.id,
      products: cart.products.map(item => ({
        product: item.product._id,
        quantity: item.quantity
      })),
      totalAmount,
      shippingAddress,
      contactNumber: contactNumber || '',
      paymentStatus: 'paid',
      orderStatus: 'processing'
    });

    for (const item of cart.products) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product._id, {
          $inc: { stock: -item.quantity }
        });
      }
    }

    await Cart.findOneAndUpdate({ user: req.user.id }, { products: [] });

    // Populate the order before returning for confirmation page
    const populatedOrder = await Order.findById(order._id)
      .populate('products.product')
      .populate('user', 'name email');

    res.status(201).json({ success: true, data: populatedOrder });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('products.product')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('products.product').populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('products.product').populate('user', 'name email');
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;
    const updateData = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('products.product')
      .populate('user', 'name email');
      
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
