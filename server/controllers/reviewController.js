// controllers/reviewController.js - Property reviews with ratings
const Review = require('../models/Review');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const mongoose = require('mongoose');

// POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { propertyId, bookingId, ratings, comment } = req.body;

    // Check for duplicate review first
    const existing = await Review.findOne({ reviewer: req.user.id, property: propertyId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this property' });
    }

    // Try to find a real booking if a valid ObjectId was provided
    let resolvedBookingId = null;
    let isVerified = false;

    if (bookingId && mongoose.Types.ObjectId.isValid(bookingId)) {
      const booking = await Booking.findOne({
        _id: bookingId,
        tenant: req.user.id,
        property: propertyId,
        status: { $in: ['Completed', 'Active', 'Confirmed'] }
      });
      if (booking) {
        resolvedBookingId = booking._id;
        isVerified = true;
      }
    }

    // If no valid booking found, check if user has ANY booking for this property
    if (!resolvedBookingId) {
      const anyBooking = await Booking.findOne({
        tenant: req.user.id,
        property: propertyId,
      });
      if (anyBooking) {
        resolvedBookingId = anyBooking._id;
        isVerified = ['Confirmed', 'Active', 'Completed'].includes(anyBooking.status);
      }
    }

    // Build review data — booking is optional
    const reviewData = {
      property: propertyId,
      reviewer: req.user.id,
      ratings,
      comment,
      isVerified,
      createdAt: new Date()
    };
    if (resolvedBookingId) reviewData.booking = resolvedBookingId;

    // Bypass MongoDB-level JSON schema validators (same fix as properties collection)
    const doc = new Review(reviewData);
    await doc.validate(); // still run Mongoose-level validation
    const result = await Review.collection.insertOne(doc.toObject(), { bypassDocumentValidation: true });
    const review = await Review.findById(result.insertedId).populate('reviewer', 'name avatar');

    // Recalculate property ratings from all reviews
    const allReviews = await Review.find({ property: propertyId });
    const count = allReviews.length;
    const avg = (field) => allReviews.reduce((acc, r) => acc + (r.ratings[field] || 0), 0) / count;

    await Property.findByIdAndUpdate(propertyId, {
      'ratings.overall':        +avg('vibe').toFixed(1),
      'ratings.vibe':           +avg('vibe').toFixed(1),
      'ratings.cleanliness':    +avg('cleanliness').toFixed(1),
      'ratings.food':           +avg('food').toFixed(1),
      'ratings.ownerBehaviour': +avg('ownerBehaviour').toFixed(1),
      'ratings.location':       +avg('location').toFixed(1),
      'ratings.count': count
    });

    res.status(201).json({ success: true, review });
  } catch (error) {
    console.error('createReview error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reviews/:propertyId
exports.getPropertyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ property: req.params.propertyId })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
