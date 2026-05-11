// routes/rentTrend.js
const express = require('express');
const router  = express.Router();
const { getRentTrend } = require('../controllers/rentTrendController');

router.get('/', getRentTrend);

module.exports = router;
