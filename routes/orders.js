const express = require('express');
const { createOrder, getMyOrders, getOrder, getAllOrders, updateOrderStatus } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').post(protect, createOrder).get(protect, authorize('admin'), getAllOrders);
router.route('/myorders').get(protect, getMyOrders);
router.route('/:id').get(protect, getOrder).put(protect, authorize('admin'), updateOrderStatus);

module.exports = router;
