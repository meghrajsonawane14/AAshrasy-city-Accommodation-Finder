// routes/payment.js - Razorpay payment routes
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { createOrder, verifyPayment, refundPayment, webhook } = require('../controllers/paymentController');

router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.post('/refund/:bookingId', protect, refundPayment);
router.post('/webhook', webhook);

module.exports = router;
