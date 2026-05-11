// routes/adminRoutes.js - Full enterprise admin routes
const express = require('express');
const router = express.Router();
const {
  getPendingProperties, updatePropertyStatus, getAllProperties, deletePropertyAdmin,
  getAllUsers, deleteUser, changeUserRole,
  getAllBookings, getAllReviews, deleteReview,
  getAdminStats, exportData
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

// Stats
router.get('/stats', getAdminStats);

// Properties
router.get('/properties', getAllProperties);
router.get('/properties/pending', getPendingProperties);
router.put('/properties/:id/status', updatePropertyStatus);
router.delete('/properties/:id', deletePropertyAdmin);

// Users
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/role', changeUserRole);

// Bookings
router.get('/bookings', getAllBookings);

// Reviews
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

// Export
router.get('/export/:type', exportData);

module.exports = router;
