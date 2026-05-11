const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['PG', 'Hostel', 'Flat', 'Cot'], required: true },
  gender: { type: String, enum: ['Boys', 'Girls', 'Family'], required: true },
  description: { type: String, required: true },
  
  address: {
    street: { type: String, required: true },
    area: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    coordinates: { lat: Number, lng: Number }
  },
  
  pricing: {
    monthly: { type: Number, required: true },
    deposit: { type: Number, required: true },
    advance: { type: Number }, // auto-calculated as 30%
    maintenance: { type: Number, default: 0 },
    allInclusive: { type: Boolean, default: true }
  },
  
  amenities: [{ type: String }],
  
  media: {
    photos: [{ url: String, publicId: String }],
    videos: [{ url: String, publicId: String }],
    virtualTour: { type: String, default: '' }  // URL for 360° video
  },
  
  rules: {
    veg: { type: Boolean, default: false },
    noAlcohol: { type: Boolean, default: false },
    noSmoking: { type: Boolean, default: false },
    nightShiftFriendly: { type: Boolean, default: false },
    guestsAllowed: { type: Boolean, default: true }
  },
  
  womenFriendly: {
    isVerified: { type: Boolean, default: false },
    hasFemalWarden: { type: Boolean, default: false },
    hasCCTV: { type: Boolean, default: false }
  },
  
  availability: {
    status: { type: String, enum: ['Available', 'Booked', 'Occupied'], default: 'Available' },
    totalRooms: { type: Number, default: 1 },
    availableRooms: { type: Number, default: 1 }
  },
  
  ratings: {
    overall: { type: Number, default: 0 },
    vibe: { type: Number, default: 0 },
    cleanliness: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    ownerBehaviour: { type: Number, default: 0 },
    location: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  
  vibeScore: { type: Number, default: 50 },
  bhk: { type: String, enum: ['1BHK', '2BHK', '3BHK', '4BHK', 'Studio', ''], default: '' },
  
  verificationStatus: { 
    type: String, 
    enum: ['Pending', 'Verified', 'Rejected'], 
    default: 'Pending' 
  },
  
  isActive: { type: Boolean, default: false }, // becomes true after admin approval
  
  nearbyPlaces: [{
    name: String,
    type: String,
    distance: String
  }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

PropertySchema.pre('save', function(next) {
  this.pricing.advance = Math.round(this.pricing.monthly * 0.3);
  this.updatedAt = Date.now();
  next();
});

PropertySchema.index({ 'address.city': 1, 'pricing.monthly': 1, type: 1 });
PropertySchema.index({ verificationStatus: 1, isActive: 1 });

module.exports = mongoose.model('Property', PropertySchema);
