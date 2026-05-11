// routes/similar.js
const express = require('express');
const router  = express.Router();
const { getSimilarToMe, saveSearchHistory } = require('../controllers/similarController');
const { protect } = require('../middleware/auth');

router.get('/similar-to-me', protect, getSimilarToMe);
router.post('/search-history', protect, saveSearchHistory);

module.exports = router;
