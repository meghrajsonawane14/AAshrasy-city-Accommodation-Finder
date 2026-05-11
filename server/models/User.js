const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  phone: { type: String },
  role: { type: String, enum: ['user', 'owner', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  preferences: {
    tenantType: { type: String, enum: ['Student', 'Working Professional', 'Family'], default: 'Student' },
    budget: { type: Number, default: 10000 },
    preferredCity: { type: String, default: '' },
    amenities: [String],
    dietType: { type: String, enum: ['Veg', 'Non-veg', 'Both'], default: 'Both' }
  },
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  searchHistory: [{ query: String, timestamp: { type: Date, default: Date.now } }],
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
