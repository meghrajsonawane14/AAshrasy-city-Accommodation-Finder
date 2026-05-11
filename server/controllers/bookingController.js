// controllers/bookingController.js - Booking management for users and owners
const Booking = require('../models/Booking');
const Property = require('../models/Property');

// GET /api/bookings/my - tenant's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ tenant: req.user.id })
      .populate('property', 'name type media address pricing')
      .populate('owner', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/bookings/owner - owner's bookings
exports.getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user.id })
      .populate('property', 'name type address')
      .populate('tenant', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/bookings/:id
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('property')
      .populate('tenant', 'name email phone')
      .populate('owner', 'name phone');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    // Only allow tenant, owner, or admin
    if (
      booking.tenant._id.toString() !== req.user.id &&
      booking.owner._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/bookings/trial - 3-day trial stay booking
exports.createTrialBooking = async (req, res) => {
  try {
    const { propertyId, moveInDate } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    const trialAmount = Math.round(property.pricing.monthly * 0.1); // 10% for trial

    const booking = await Booking.create({
      property: propertyId,
      tenant: req.user.id,
      owner: property.owner,
      moveInDate,
      duration: 1,
      bookingType: 'Trial',
      payment: {
        advanceAmount: trialAmount,
        totalRent: trialAmount,
        status: 'Pending'
      }
    });

    res.status(201).json({ success: true, booking, trialAmount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
