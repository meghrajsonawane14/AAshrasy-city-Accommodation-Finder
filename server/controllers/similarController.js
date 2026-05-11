// controllers/similarController.js - "Similar to me" recommendations from search history
const Property = require('../models/Property');
const User     = require('../models/User');

// POST /api/similar-to-me  (auth required)
exports.getSimilarToMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // ── Build preference profile from search history + saved properties ──
    const history = user.searchHistory || [];
    const saved   = user.savedProperties || [];

    // Extract cities from search history
    const cityCounts = {};
    const typeCounts = {};
    history.forEach(h => {
      try {
        const q = typeof h.query === 'string' ? JSON.parse(h.query) : h.query;
        if (q.city) cityCounts[q.city] = (cityCounts[q.city] || 0) + 1;
        if (q.type) typeCounts[q.type] = (typeCounts[q.type] || 0) + 1;
      } catch {}
    });

    // Top city and type from history
    const topCity = Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || user.preferences?.preferredCity || '';
    const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    const budget  = user.preferences?.budget || 10000;

    // ── Query properties matching the profile ──
    const query = { isActive: true, verificationStatus: 'Verified' };
    if (topCity) query['address.city'] = new RegExp(topCity, 'i');
    if (topType) query.type = topType;
    if (budget)  query['pricing.monthly'] = { $lte: budget * 1.2 };

    // Exclude already saved
    if (saved.length > 0) query._id = { $nin: saved };

    let properties = await Property.find(query)
      .populate('owner', 'name phone')
      .sort({ 'ratings.overall': -1 })
      .limit(6);

    // Fallback: if no results, relax filters
    if (properties.length === 0) {
      const fallback = { isActive: true, verificationStatus: 'Verified' };
      if (budget) fallback['pricing.monthly'] = { $lte: budget * 1.5 };
      properties = await Property.find(fallback)
        .populate('owner', 'name phone')
        .sort({ 'ratings.overall': -1 })
        .limit(6);
    }

    res.json({
      success: true,
      properties,
      profile: { topCity, topType, budget, historyCount: history.length }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/search-history  (save a search query)
exports.saveSearchHistory = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.json({ success: true });

    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        searchHistory: {
          $each: [{ query: JSON.stringify(query), timestamp: new Date() }],
          $slice: -20  // keep last 20 searches
        }
      }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
