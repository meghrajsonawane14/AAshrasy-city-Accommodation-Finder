// routes/properties.js - Property routes
const express = require('express');
const router = express.Router();
const {
  createProperty, getProperties, getPropertyById, updateProperty,
  deleteProperty, getOwnerProperties, getPlatformStats,
  getFeaturedProperties, getRecommendations, saveProperty
} = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/stats', getPlatformStats);
router.get('/featured', getFeaturedProperties);
router.get('/recommend', getRecommendations);
router.get('/my', protect, authorize('owner'), getOwnerProperties);
router.get('/', getProperties);
router.get('/:id', getPropertyById);
router.post('/', protect, authorize('owner'), upload.fields([
  { name: 'files', maxCount: 20 },
  { name: 'tour360', maxCount: 1 }
]), createProperty);
router.put('/:id', protect, authorize('owner', 'admin'), upload.fields([
  { name: 'files', maxCount: 20 },
  { name: 'tour360', maxCount: 1 }
]), updateProperty);
router.delete('/:id', protect, authorize('owner', 'admin'), deleteProperty);
router.put('/:id/save', protect, saveProperty);

module.exports = router;
