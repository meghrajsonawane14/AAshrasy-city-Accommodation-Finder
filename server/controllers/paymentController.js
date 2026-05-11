// controllers/paymentController.js - Razorpay order creation, verification, refund
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Property = require('../models/Property');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req, res) => {
  try {
    const { propertyId, moveInDate, duration, bookingType } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const monthly = property.pricing.monthly;
    if (!monthly || monthly <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid property pricing' });
    }

    // Calculate advance — always compute fresh, never rely on stored value
    const advanceAmount = bookingType === 'Trial'
      ? Math.round(monthly * 0.1)   // 10% for trial
      : Math.round(monthly * 0.3);  // 30% for regular

    const totalRent = monthly * (duration || 1);

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: advanceAmount * 100, // convert to paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: { propertyId: propertyId.toString(), tenantId: req.user.id.toString() }
    });

    // Create pending booking in DB
    const booking = await Booking.collection.insertOne({
      property: property._id,
      tenant: req.user._id,
      owner: property.owner,
      moveInDate: new Date(moveInDate),
      duration: duration || 1,
      bookingType: bookingType || 'Regular',
      payment: {
        advanceAmount,
        totalRent,
        razorpayOrderId: order.id,
        status: 'Pending'
      },
      status: 'Pending',
      cancellation: { refundStatus: 'Not Applicable' },
      createdAt: new Date()
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: advanceAmount,
      bookingId: booking.insertedId,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('createOrder error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

    // Verify signature
    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest('hex');

    if (expectedSign !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }

    // Update booking
    const { ObjectId } = require('mongoose').Types;
    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      {
        'payment.razorpayPaymentId': razorpay_payment_id,
        'payment.razorpaySignature': razorpay_signature,
        'payment.status': 'Paid',
        'payment.paidAt': new Date(),
        status: 'Confirmed'
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Update property availability
    await Property.findByIdAndUpdate(booking.property, {
      'availability.status': 'Booked',
      $inc: { 'availability.availableRooms': -1 }
    });

    res.json({ success: true, message: 'Payment verified! Booking confirmed.', booking });
  } catch (error) {
    console.error('verifyPayment error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.refundPayment = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.tenant.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (booking.payment.status !== 'Paid') {
      return res.status(400).json({ success: false, message: 'No payment to refund' });
    }

    const refund = await razorpay.payments.refund(booking.payment.razorpayPaymentId, {
      amount: booking.payment.advanceAmount * 100,
      notes: { reason: 'Tenant cancellation - full refund guaranteed' }
    });

    await Booking.findByIdAndUpdate(req.params.bookingId, {
      status: 'Cancelled',
      'payment.status': 'Refunded',
      'cancellation.requestedAt': new Date(),
      'cancellation.refundStatus': 'Processing',
      'cancellation.refundId': refund.id
    });

    await Property.findByIdAndUpdate(booking.property, {
      'availability.status': 'Available',
      $inc: { 'availability.availableRooms': 1 }
    });

    res.json({
      success: true,
      message: 'Refund initiated. Amount will be credited in 5-7 business days.',
      refundId: refund.id
    });
  } catch (error) {
    console.error('refundPayment error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.webhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    if (req.body.event === 'refund.processed') {
      const refundId = req.body.payload?.refund?.entity?.id;
      if (refundId) {
        await Booking.findOneAndUpdate(
          { 'cancellation.refundId': refundId },
          { 'cancellation.refundStatus': 'Refunded' }
        );
      }
    }

    res.json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
