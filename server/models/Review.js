const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: false },
  
  ratings: {
    vibe: { type: Number, min: 1, max: 5, required: true },
    cleanliness: { type: Number, min: 1, max: 5, required: true },
    food: { type: Number, min: 1, max: 5 },
    ownerBehaviour: { type: Number, min: 1, max: 5, required: true },
    location: { type: Number, min: 1, max: 5, required: true }
  },
  
  comment: { type: String, required: true, minlength: 20 },
  media: [{ url: String, type: String }], // photos/videos by tenant
  
  isVerified: { type: Boolean, default: false }, // only from verified bookings
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', ReviewSchema);
