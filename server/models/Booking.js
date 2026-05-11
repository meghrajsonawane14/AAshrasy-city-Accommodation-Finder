const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  moveInDate: { type: Date, required: true },
  duration: { type: Number, required: true }, // months
  
  payment: {
    advanceAmount: { type: Number, required: true },
    totalRent: { type: Number, required: true },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    status: { type: String, enum: ['Pending', 'Paid', 'Refunded', 'Failed'], default: 'Pending' },
    paidAt: { type: Date }
  },
  
  status: { 
    type: String, 
    enum: ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'], 
    default: 'Pending' 
  },
  
  cancellation: {
    requestedAt: { type: Date },
    reason: { type: String },
    refundStatus: { type: String, enum: ['Not Applicable', 'Processing', 'Refunded'], default: 'Not Applicable' },
    refundId: { type: String }
  },
  
  bookingType: { type: String, enum: ['Regular', 'Trial'], default: 'Regular' },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', BookingSchema);
