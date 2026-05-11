// routes/booking.js - Booking routes
const express = require('express');
const router = express.Router();
const { getUserBookings, getOwnerBookings, getBookingById, createTrialBooking } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, getUserBookings);
router.get('/owner', protect, authorize('owner'), getOwnerBookings);
router.post('/trial', protect, createTrialBooking);
router.get('/:id', protect, getBookingById);

module.exports = router;
