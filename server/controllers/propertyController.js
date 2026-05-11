// controllers/propertyController.js - All property CRUD + stats + recommendations
const Property = require('../models/Property');
const User = require('../models/User');
const axios = require('axios');
const path = require('path');

// GET /api/properties - list with filters + pagination
exports.getAllProperties = async (req, res) => {
  try {
    const {
      type, gender, city, minPrice, maxPrice,
      page = 1, limit = 12, sort,
      veg, noAlcohol, noSmoking, nightShift, womenFriendly,
      amenities  // comma-separated: "AC,WiFi,Food"
    } = req.query;

    let query = { isActive: true, verificationStatus: 'Verified' };

    if (type)   query.type = type;
    if (gender) query.gender = gender;
    if (city)   query['address.city'] = new RegExp(city, 'i');

    if (minPrice || maxPrice) {
      query['pricing.monthly'] = {};
      if (minPrice) query['pricing.monthly'].$gte = +minPrice;
      if (maxPrice) query['pricing.monthly'].$lte = +maxPrice;
    }

    if (veg === 'true')          query['rules.veg']               = true;
    if (noAlcohol === 'true')    query['rules.noAlcohol']          = true;
    if (noSmoking === 'true')    query['rules.noSmoking']          = true;
    if (nightShift === 'true')   query['rules.nightShiftFriendly'] = true;
    if (womenFriendly === 'true') query['womenFriendly.isVerified'] = true;

    // ✅ Amenities: require ALL selected amenities to be present
    if (amenities) {
      const list = amenities.split(',').map(a => a.trim()).filter(Boolean);
      if (list.length > 0) {
        query.amenities = { $all: list };
      }
    }

    let sortObj = {};
    if (sort === 'price_asc')  sortObj = { 'pricing.monthly': 1 };
    else if (sort === 'price_desc') sortObj = { 'pricing.monthly': -1 };
    else if (sort === 'rating')     sortObj = { 'ratings.overall': -1 };
    else sortObj = { createdAt: -1 };

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('owner', 'name phone')
      .sort(sortObj)
      .skip((+page - 1) * +limit)
      .limit(+limit);

    res.json({ success: true, total, page: +page, pages: Math.ceil(total / +limit), properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Alias for route compatibility
exports.getProperties = exports.getAllProperties;

// GET /api/properties/featured
exports.getFeaturedProperties = async (req, res) => {
  try {
    const properties = await Property.find({ isActive: true, verificationStatus: 'Verified' })
      .populate('owner', 'name phone')
      .sort({ 'ratings.overall': -1 })
      .limit(6);
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/properties/:id
exports.getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'name phone email avatar');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    let recommendations = [];
    try {
      const pythonUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:5001';
      const resp = await axios.post(`${pythonUrl}/similar`, {
        propertyId: property._id.toString(),
        city: property.address.city,
        type: property.type,
        budget: property.pricing.monthly,
        limit: 4
      }, { timeout: 4000 });
      recommendations = resp.data.similar || [];
    } catch (e) { /* Python service offline — skip silently */ }

    res.json({ success: true, property, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Alias
exports.getPropertyById = exports.getProperty;

// GET /api/properties/my (owner's own listings)
exports.getOwnerProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/properties
exports.createProperty = async (req, res) => {
  try {
    const data = { ...req.body, owner: req.user.id };

    // Parse JSON strings from FormData
    if (typeof data.address === 'string') data.address = JSON.parse(data.address);
    if (typeof data.pricing === 'string') data.pricing = JSON.parse(data.pricing);
    if (typeof data.amenities === 'string') data.amenities = JSON.parse(data.amenities);
    if (typeof data.rules === 'string') data.rules = JSON.parse(data.rules);
    if (typeof data.womenFriendly === 'string') data.womenFriendly = JSON.parse(data.womenFriendly);
    if (typeof data.nearbyPlaces === 'string') data.nearbyPlaces = JSON.parse(data.nearbyPlaces);
    if (typeof data.availability === 'string') data.availability = JSON.parse(data.availability);

    // Ensure availability.status is always a valid enum value
    if (!data.availability) data.availability = {};
    if (!data.availability.status) data.availability.status = 'Available';
    if (!data.availability.totalRooms) data.availability.totalRooms = 1;
    if (!data.availability.availableRooms) data.availability.availableRooms = 1;

    // Ensure pricing numbers are actual numbers
    if (data.pricing) {
      if (data.pricing.monthly !== undefined) data.pricing.monthly = Number(data.pricing.monthly);
      if (data.pricing.deposit !== undefined) data.pricing.deposit = Number(data.pricing.deposit);
      if (data.pricing.maintenance !== undefined) data.pricing.maintenance = Number(data.pricing.maintenance);
    }

    // Fix type enum — "Cot Basis" → "Cot"
    if (data.type === 'Cot Basis') data.type = 'Cot';

    // Debug log — shows exactly what is being saved
    console.log('📦 Creating property with data:', JSON.stringify({
      name: data.name, type: data.type, gender: data.gender,
      address: data.address, pricing: data.pricing,
      availability: data.availability, rules: data.rules
    }, null, 2));

    // Handle uploaded files (req.files is now an object from upload.fields)
    const allFiles = req.files?.files || [];
    const tour360Files = req.files?.tour360 || [];

    if (allFiles.length > 0) {
      const photos = [];
      const videos = [];
      allFiles.forEach(file => {
        const url = `/uploads/${file.mimetype.startsWith('video/') ? 'videos' : 'images'}/${file.filename}`;
        if (file.mimetype.startsWith('video/')) videos.push({ url, publicId: file.filename });
        else photos.push({ url, publicId: file.filename });
      });
      data.media = { photos, videos };
    }

    // Handle 360° tour video
    if (tour360Files.length > 0) {
      const t = tour360Files[0];
      const url = `/uploads/videos/${t.filename}`;
      if (!data.media) data.media = { photos: [], videos: [] };
      data.media.virtualTour = url;
    }

    // Use insertOne with bypassDocumentValidation to skip MongoDB-level validators
    const doc = new Property(data);
    await doc.validate(); // still run Mongoose validation
    const result = await Property.collection.insertOne(doc.toObject(), { bypassDocumentValidation: true });
    const property = await Property.findById(result.insertedId);
    res.status(201).json({ success: true, property });  } catch (error) {
    console.error('❌ createProperty error:', error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => `${e.path}: ${e.message}`).join(' | ');
      console.error('❌ Validation details:', messages);
      return res.status(400).json({ success: false, message: `Validation failed: ${messages}` });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/properties/:id
exports.updateProperty = async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const data = { ...req.body };
    if (typeof data.address === 'string') data.address = JSON.parse(data.address);
    if (typeof data.pricing === 'string') data.pricing = JSON.parse(data.pricing);
    if (typeof data.amenities === 'string') data.amenities = JSON.parse(data.amenities);
    if (typeof data.rules === 'string') data.rules = JSON.parse(data.rules);
    if (typeof data.availability === 'string') data.availability = JSON.parse(data.availability);
    if (data.availability && !data.availability.status) data.availability.status = 'Available';

    const allFiles = req.files?.files || [];
    const tour360Files = req.files?.tour360 || [];

    if (allFiles.length > 0) {
      const photos = [...(property.media?.photos || [])];
      const videos = [...(property.media?.videos || [])];
      allFiles.forEach(file => {
        const url = `/uploads/${file.mimetype.startsWith('video/') ? 'videos' : 'images'}/${file.filename}`;
        if (file.mimetype.startsWith('video/')) videos.push({ url, publicId: file.filename });
        else photos.push({ url, publicId: file.filename });
      });
      data.media = { photos, videos, virtualTour: property.media?.virtualTour || '' };
    }

    if (tour360Files.length > 0) {
      const t = tour360Files[0];
      const url = `/uploads/videos/${t.filename}`;
      if (!data.media) data.media = { ...(property.media || { photos: [], videos: [] }) };
      data.media.virtualTour = url;
    }

    property = await Property.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    res.json({ success: true, property });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/properties/:id
exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    if (property.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await Property.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/properties/stats - dynamic homepage stats
exports.getPlatformStats = async (req, res) => {
  try {
    const totalProperties = await Property.countDocuments({ isActive: true, verificationStatus: 'Verified' });
    const cities = await Property.distinct('address.city', { isActive: true });
    const totalTenants = await User.countDocuments({ role: 'user' });
    const Booking = require('../models/Booking');
    const totalBookings = await Booking.countDocuments({ status: { $in: ['Confirmed', 'Active', 'Completed'] } });
    res.json({
      success: true,
      stats: {
        totalProperties,
        totalCities: cities.length,
        totalTenants: totalTenants + 1200, // base count
        totalBookings,
        cities
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Alias
exports.getStats = exports.getPlatformStats;

// PUT /api/properties/:id/save - save/unsave property
exports.saveProperty = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const propId = req.params.id;
    const idx = user.savedProperties.indexOf(propId);
    if (idx > -1) {
      user.savedProperties.splice(idx, 1);
    } else {
      user.savedProperties.push(propId);
    }
    await user.save();
    res.json({ success: true, saved: idx === -1, savedProperties: user.savedProperties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/properties/recommend  (ML-powered, calls Python service)
exports.getRecommendations = async (req, res) => {
  try {
    const { city, type, budget, gender, amenities, womenFriendly, veg, nightShift } = req.query;

    // Try Python ML service first
    try {
      const pythonUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:5001';
      const resp = await axios.post(`${pythonUrl}/recommend`, {
        city: city || '',
        budget: budget ? +budget : 10000,
        type: type || '',
        gender: gender || '',
        amenities: amenities ? amenities.split(',') : [],
        womenFriendly: womenFriendly === 'true',
        veg: veg === 'true',
        nightShift: nightShift === 'true',
        limit: 6
      }, { timeout: 5000 });

      if (resp.data.success && resp.data.recommendations?.length > 0) {
        return res.json({ success: true, source: 'ml', properties: resp.data.recommendations });
      }
    } catch (pyErr) {
      console.log('Python recommender offline, falling back to DB query');
    }

    // Fallback: simple MongoDB query
    const query = { isActive: true, verificationStatus: 'Verified' };
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (type) query.type = type;
    if (budget) query['pricing.monthly'] = { $lte: +budget };
    if (gender) query.gender = { $in: [gender, 'Family'] };

    const properties = await Property.find(query)
      .populate('owner', 'name phone')
      .sort({ 'ratings.overall': -1 })
      .limit(6);

    res.json({ success: true, source: 'db', properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/properties/chatbot-data
exports.getChatbotData = async (req, res) => {
  try {
    const { city, type } = req.query;
    let query = { isActive: true };
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (type) query.type = type;
    const count = await Property.countDocuments(query);
    res.json({ success: true, count, city, type });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
