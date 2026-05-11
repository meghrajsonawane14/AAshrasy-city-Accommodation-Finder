// pages/PropertyDetails.jsx - Full property detail page with VibeMatch + 3-Day Trial
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPropertyById, getPropertyReviews, saveProperty, createReview } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import BookingModal from '../components/BookingModal';
import RecommendationWidget from '../components/RecommendationWidget';
import RentTrendWidget from '../components/RentTrendWidget';
import MonthlyPaymentWidget from '../components/MonthlyPaymentWidget';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=500&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=500&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=500&fit=crop',
];

/* ── VibeMatch circular gauge ── */
const VibeGauge = ({ score }) => {
  const s = score || 75;
  const r = 52;
  const circ = 2 * Math.PI * r;
  const fill = (s / 100) * circ;
  const color = s >= 85 ? '#10b981' : s >= 70 ? '#0ea5e9' : s >= 55 ? '#f59e0b' : '#ef4444';
  const label = s >= 85 ? 'Excellent Match' : s >= 70 ? 'Good Match' : s >= 55 ? 'Fair Match' : 'Low Match';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 120 120" className="w-32 h-32 -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold" style={{ color }}>{s}</span>
          <span className="text-xs text-gray-500 font-medium">/ 100</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-bold" style={{ color }}>{label}</span>
    </div>
  );
};

/* ── Star row ── */
const StarRating = ({ value, label }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-sm text-gray-600 w-36">{label}</span>
    <div className="flex items-center gap-1 flex-1">
      <div className="flex-1 bg-gray-100 rounded-full h-2 mx-2">
        <div className="h-2 rounded-full bg-amber-400 transition-all" style={{ width: `${(value / 5) * 100}%` }} />
      </div>
      <span className="text-sm font-bold text-gray-700 w-8 text-right">{(value || 0).toFixed(1)}</span>
    </div>
  </div>
);

const PropertyDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [show360, setShow360] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingType, setBookingType] = useState('Regular');
  const [saved, setSaved] = useState(false);
  const [offerText, setOfferText] = useState('');
  const [offerSent, setOfferSent] = useState(false);
  // Vibe Rating form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ vibe: 0, cleanliness: 0, food: 0, ownerBehaviour: 0, location: 0, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    Promise.all([
      getPropertyById(id).then(r => setProperty(r.data.property)),
      getPropertyReviews(id).then(r => setReviews(r.data.reviews || []))
    ]).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!user) return;
    try {
      const res = await saveProperty(id);
      setSaved(res.data.saved);
    } catch {}
  };

  const handleOffer = () => {
    if (!offerText) return;
    setOfferSent(true);
    setTimeout(() => setOfferSent(false), 3000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { window.location.href = '/login'; return; }
    const { vibe, cleanliness, food, ownerBehaviour, location, comment } = reviewForm;
    if (!vibe || !cleanliness || !ownerBehaviour || !location) {
      setReviewMsg('❌ Please fill all required ratings'); return;
    }
    if (comment.length < 20) {
      setReviewMsg('❌ Comment must be at least 20 characters'); return;
    }
    setReviewSubmitting(true);
    setReviewMsg('');
    try {
      const res = await createReview({
        propertyId: id,
        ratings: { vibe, cleanliness, food: food || 3, ownerBehaviour, location },
        comment
      });
      setReviews(prev => [res.data.review, ...prev]);
      setShowReviewForm(false);
      setReviewForm({ vibe: 0, cleanliness: 0, food: 0, ownerBehaviour: 0, location: 0, comment: '' });
      setReviewMsg('✅ Review submitted successfully!');
    } catch (err) {
      setReviewMsg('❌ ' + (err.response?.data?.message || 'Failed to submit review'));
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
    </div>
  );

  if (!property) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">🏠</div>
        <h2 className="text-xl font-semibold text-gray-800">Property not found</h2>
        <Link to="/search" className="mt-4 inline-block text-sky-600 hover:underline">Browse all properties</Link>
      </div>
    </div>
  );

  const images = property.media?.photos?.length > 0
    ? property.media.photos.map(p => p.url.startsWith('http') ? p.url : `http://localhost:5000${p.url}`)
    : PLACEHOLDER_IMAGES;

  const whatsappMsg = encodeURIComponent(`Hi! I'm interested in your property "${property.name}" listed on AAshray. Can we discuss?`);
  const rawPhone = (property.owner?.phone || '').replace(/\D/g, '').replace(/^0+/, '');
  // Add India country code if not already present
  const e164Phone = rawPhone.startsWith('91') && rawPhone.length === 12
    ? rawPhone
    : rawPhone.length === 10
      ? `91${rawPhone}`
      : rawPhone;
  const hasValidPhone = e164Phone.length >= 11;
  const whatsappUrl = `https://wa.me/${e164Phone}?text=${whatsappMsg}`;

  const amenityIcons = {
    AC: '❄️', WiFi: '📶', Food: '🍽️', Laundry: '👕', CCTV: '📹',
    Parking: '🚗', Gym: '💪', Fridge: '🧊', Geyser: '🚿', TV: '📺',
    'Attached Washroom': '🚽', 'Power Backup': '🔋', Security: '🔒'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-sky-600">Home</Link>
          <span>›</span>
          <Link to="/search" className="hover:text-sky-600">Search</Link>
          <span>›</span>
          <span className="text-gray-800 font-medium">{property.name}</span>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div className="relative h-72 md:h-96 bg-gray-100">
                <img src={images[activeImg]} alt={property.name}
                  className="w-full h-full object-cover"
                  onError={e => { e.target.src = PLACEHOLDER_IMAGES[0]; }} />
                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2 flex-wrap">
                  {property.verificationStatus === 'Verified' && (
                    <span className="px-3 py-1.5 bg-emerald-500 text-white rounded-full text-xs font-bold shadow">✓ Verified</span>
                  )}
                  {property.womenFriendly?.isVerified && (
                    <span className="px-3 py-1.5 bg-pink-500 text-white rounded-full text-xs font-bold shadow">🛡️ Safe for Women</span>
                  )}
                  <span className="px-3 py-1.5 bg-sky-500 text-white rounded-full text-xs font-bold shadow">{property.type}</span>
                </div>
                {/* VibeMatch */}
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md">
                  <span className="text-sm font-bold text-sky-600">{property.vibeScore || 80}% VibeMatch</span>
                </div>
                {/* 360° Tour button — shown only if virtualTour exists */}
                {property.media?.virtualTour && (
                  <button
                    onClick={() => setShow360(true)}
                    className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/70 hover:bg-black/90 text-white px-4 py-2 rounded-xl text-sm font-semibold transition backdrop-blur-sm"
                  >
                    <span className="text-lg">🔄</span> 360° Virtual Tour
                  </button>
                )}
                {/* Nav arrows */}
                {images.length > 1 && (
                  <>
                    <button onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white transition">
                      ‹
                    </button>
                    <button onClick={() => setActiveImg(i => (i + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 rounded-full flex items-center justify-center shadow hover:bg-white transition">
                      ›
                    </button>
                  </>
                )}
              </div>
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition ${activeImg === i ? 'border-sky-500' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover"
                        onError={e => { e.target.src = PLACEHOLDER_IMAGES[0]; }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Property Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
                  <p className="text-gray-500 mt-1 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    {property.address?.street}, {property.address?.area}, {property.address?.city} - {property.address?.pincode}
                  </p>
                </div>
                <button onClick={handleSave}
                  className={`p-2.5 rounded-xl border transition ${saved ? 'bg-red-50 border-red-200 text-red-500' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-red-400'}`}>
                  {saved ? '❤️' : '🤍'}
                </button>
              </div>

              <p className="text-gray-600 mt-4 leading-relaxed text-sm">{property.description}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="px-3 py-1 bg-sky-50 text-sky-700 rounded-full text-xs font-medium">{property.gender}</span>
                {property.rules?.veg && <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">🥗 Veg Only</span>}
                {property.rules?.noAlcohol && <span className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium">🚫 No Alcohol</span>}
                {property.rules?.noSmoking && <span className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-xs font-medium">🚭 No Smoking</span>}
                {property.rules?.nightShiftFriendly && <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">🌙 Night Shift OK</span>}
              </div>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="font-bold text-gray-900 mb-4">Amenities & Facilities</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {property.amenities.map(a => (
                    <div key={a} className="flex flex-col items-center gap-1.5 p-3 bg-gray-50 rounded-xl text-center">
                      <span className="text-xl">{amenityIcons[a] || '✓'}</span>
                      <span className="text-xs text-gray-600 font-medium">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-4">Location</h2>
              <div className="h-56 bg-gradient-to-br from-sky-100 to-emerald-100 rounded-xl flex items-center justify-center border border-gray-100">
                <div className="text-center">
                  <div className="text-4xl mb-2">📍</div>
                  <p className="font-semibold text-gray-700">{property.address?.area}, {property.address?.city}</p>
                  <p className="text-sm text-gray-500 mt-1">{property.address?.pincode}</p>
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(`${property.address?.street} ${property.address?.area} ${property.address?.city}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="inline-block mt-3 px-4 py-2 bg-sky-600 text-white rounded-xl text-xs font-semibold hover:bg-sky-700 transition">
                    Open in Google Maps →
                  </a>
                </div>
              </div>
              {/* Nearby Places */}
              {property.nearbyPlaces?.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Nearby Places</p>
                  <div className="flex flex-wrap gap-2">
                    {property.nearbyPlaces.map((place, i) => (
                      <span key={i} className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-xl text-xs text-gray-600">
                        📍 {place.name} · {place.distance}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Rent Trend */}
            <RentTrendWidget city={property.address?.city} type={property.type} />

            {/* Reviews */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900">Reviews & Vibe Ratings</h2>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
                  {user && (
                    <button onClick={() => setShowReviewForm(v => !v)}
                      className="px-3 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-semibold hover:bg-sky-700 transition">
                      {showReviewForm ? 'Cancel' : '+ Write Review'}
                    </button>
                  )}
                </div>
              </div>

              {/* ── VIBE RATING FORM ── */}
              {showReviewForm && (
                <form onSubmit={handleReviewSubmit} className="mb-6 bg-sky-50 rounded-2xl p-5 border border-sky-100 space-y-4">
                  <h3 className="font-bold text-gray-900 text-sm">Rate Your Experience</h3>

                  {/* Star pickers */}
                  {[
                    { key: 'vibe', label: '🎯 Vibe', required: true },
                    { key: 'cleanliness', label: '🧹 Cleanliness', required: true },
                    { key: 'food', label: '🍽️ Food', required: false },
                    { key: 'ownerBehaviour', label: '🤝 Owner Behaviour', required: true },
                    { key: 'location', label: '📍 Location', required: true },
                  ].map(({ key, label, required }) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700 w-40">
                        {label} {required && <span className="text-red-400">*</span>}
                      </span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button key={star} type="button"
                            onClick={() => setReviewForm(f => ({ ...f, [key]: star }))}
                            className={`text-2xl transition hover:scale-110 ${reviewForm[key] >= star ? 'text-amber-400' : 'text-gray-200'}`}>
                            ★
                          </button>
                        ))}
                        <span className="text-sm text-gray-500 ml-2 self-center w-6">
                          {reviewForm[key] > 0 ? `${reviewForm[key]}/5` : ''}
                        </span>
                      </div>
                    </div>
                  ))}

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Your Review <span className="text-red-400">*</span>
                      <span className="text-gray-400 font-normal ml-1">(min 20 characters)</span>
                    </label>
                    <textarea rows={3} required minLength={20}
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      placeholder="Share your honest experience — vibe, cleanliness, food, owner behaviour..."
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none" />
                    <p className="text-xs text-gray-400 mt-1">{reviewForm.comment.length}/20 min</p>
                  </div>

                  {reviewMsg && (
                    <p className={`text-sm font-medium ${reviewMsg.startsWith('✅') ? 'text-emerald-600' : 'text-red-600'}`}>
                      {reviewMsg}
                    </p>
                  )}

                  <button type="submit" disabled={reviewSubmitting}
                    className="w-full py-3 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition disabled:opacity-60">
                    {reviewSubmitting ? 'Submitting...' : 'Submit Vibe Rating'}
                  </button>
                </form>
              )}

              {/* Rating Breakdown */}
              {property.ratings?.count > 0 && (
                <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2">
                  <StarRating value={property.ratings.vibe} label="🎯 Vibe" />
                  <StarRating value={property.ratings.cleanliness} label="🧹 Cleanliness" />
                  <StarRating value={property.ratings.food} label="🍽️ Food" />
                  <StarRating value={property.ratings.ownerBehaviour} label="🤝 Owner Behaviour" />
                  <StarRating value={property.ratings.location} label="📍 Location" />
                </div>
              )}

              {reviews.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <div className="text-3xl mb-2">⭐</div>
                  <p className="text-sm">No reviews yet.</p>
                  {user
                    ? <button onClick={() => setShowReviewForm(true)} className="mt-2 text-sky-600 text-sm font-medium hover:underline">Be the first to rate the vibe!</button>
                    : <Link to="/login" className="mt-2 text-sky-600 text-sm font-medium hover:underline">Login to write a review</Link>
                  }
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r._id} className="border-b border-gray-50 pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-9 h-9 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 font-bold text-sm">
                          {r.reviewer?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{r.reviewer?.name}</p>
                          <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                        </div>
                        {r.isVerified && (
                          <span className="ml-auto px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-medium">✓ Verified Stay</span>
                        )}
                      </div>
                      {/* Vibe rating pills */}
                      <div className="flex flex-wrap gap-2 mb-2">
                        {[
                          { label: '🎯 Vibe', val: r.ratings?.vibe },
                          { label: '🧹 Clean', val: r.ratings?.cleanliness },
                          { label: '🤝 Owner', val: r.ratings?.ownerBehaviour },
                          { label: '📍 Location', val: r.ratings?.location },
                        ].map(item => item.val ? (
                          <span key={item.label} className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            item.val >= 4 ? 'bg-emerald-100 text-emerald-700' :
                            item.val >= 3 ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {item.label} {item.val}/5
                          </span>
                        ) : null)}
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Price Negotiation */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-2">💬 Send Best Offer</h2>
              <p className="text-sm text-gray-500 mb-4">Negotiate rent directly with the owner</p>
              {offerSent ? (
                <div className="p-4 bg-emerald-50 rounded-xl text-emerald-700 text-sm font-medium">
                  ✅ Your offer has been sent to the owner! They'll respond via WhatsApp.
                </div>
              ) : (
                <div className="flex gap-2">
                  <input type="text" value={offerText} onChange={e => setOfferText(e.target.value)}
                    placeholder={`Your offer (e.g. ₹${Math.round(property.pricing.monthly * 0.9).toLocaleString('en-IN')}/month)`}
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                  <button onClick={handleOffer} disabled={!offerText}
                    className="px-5 py-3 bg-sky-600 text-white rounded-xl text-sm font-semibold hover:bg-sky-700 transition disabled:opacity-50">
                    Send
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="space-y-4">

            {/* ── 3-DAY TRIAL CARD (most prominent) ── */}
            <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-5 text-white shadow-lg">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <h3 className="font-extrabold text-lg leading-tight">3-Day Trial Stay</h3>
                  <p className="text-purple-200 text-xs">Not sure? Try before you commit!</p>
                </div>
              </div>

              {/* Trial price breakdown */}
              <div className="bg-white/10 rounded-xl p-3 mb-4 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-purple-200">Monthly Rent</span>
                  <span className="font-semibold">₹{property.pricing.monthly.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-200">Trial Cost (10%)</span>
                  <span className="font-bold text-yellow-300 text-base">
                    ₹{Math.round(property.pricing.monthly * 0.1).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="border-t border-white/20 pt-1.5 text-xs text-purple-200">
                  ✓ Stay 3 days &nbsp;·&nbsp; ✓ Full refund if not satisfied &nbsp;·&nbsp; ✓ No commitment
                </div>
              </div>

              {property.availability?.status !== 'Booked' && (
                <button
                  onClick={() => { setBookingType('Trial'); setShowBooking(true); }}
                  className="w-full py-3 bg-white text-purple-700 rounded-xl font-extrabold text-sm hover:bg-purple-50 transition shadow"
                >
                  🎯 Start 3-Day Trial — ₹{Math.round(property.pricing.monthly * 0.1).toLocaleString('en-IN')} only
                </button>
              )}
            </div>

            {/* ── VIBEMATCH CARD ── */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🎯</span>
                <div>
                  <h3 className="font-bold text-gray-900">VibeMatch Score</h3>
                  <p className="text-xs text-gray-500">How well this place fits you</p>
                </div>
              </div>

              <div className="flex items-center justify-center mb-4">
                <VibeGauge score={property.vibeScore} />
              </div>

              {/* Score breakdown */}
              <div className="space-y-1 bg-gray-50 rounded-xl p-3">
                {[
                  { label: '💰 Budget Fit', val: property.pricing.monthly <= 10000 ? 90 : property.pricing.monthly <= 15000 ? 75 : 60 },
                  { label: '🏠 Type Match', val: 85 },
                  { label: '⭐ Rating', val: Math.round(((property.ratings?.overall || 3.5) / 5) * 100) },
                  { label: '✅ Verified', val: property.verificationStatus === 'Verified' ? 100 : 50 },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-28 flex-shrink-0">{item.label}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-sky-500" style={{ width: `${item.val}%` }} />
                    </div>
                    <span className="text-xs font-bold text-gray-600 w-8 text-right">{item.val}%</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-400 text-center mt-3">
                Score based on budget, type, ratings & verification
              </p>
            </div>

            {/* ── REGULAR BOOKING CARD ── */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 sticky top-24">
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-gray-900">₹{property.pricing.monthly.toLocaleString('en-IN')}</span>
                  <span className="text-gray-500 text-sm">/month</span>
                </div>
                {property.pricing.allInclusive && (
                  <span className="text-xs text-emerald-600 font-medium">✓ All-inclusive · No hidden charges</span>
                )}
              </div>

              <div className="space-y-2 mb-4 text-sm bg-gray-50 rounded-xl p-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Security Deposit</span>
                  <span className="font-semibold">₹{property.pricing.deposit.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Advance to Pay (30%)</span>
                  <span className="font-bold text-sky-600">₹{(property.pricing.advance || Math.round(property.pricing.monthly * 0.3)).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Brokerage</span>
                  <span className="font-bold text-emerald-600">₹0 (Zero!)</span>
                </div>
              </div>

              {/* Availability */}
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-4 text-sm font-medium ${
                property.availability?.status === 'Available' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}>
                <span className={`w-2 h-2 rounded-full animate-pulse ${property.availability?.status === 'Available' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                {property.availability?.status || 'Available'} · {property.availability?.availableRooms || 1} room(s) left
              </div>

              {property.availability?.status !== 'Booked' && (
                <button onClick={() => { setBookingType('Regular'); setShowBooking(true); }}
                  className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-emerald-600 text-white rounded-2xl font-bold text-sm hover:opacity-90 transition shadow-md">
                  Book Now — Pay ₹{(property.pricing.advance || Math.round(property.pricing.monthly * 0.3)).toLocaleString('en-IN')}
                </button>
              )}

              <div className="mt-3 p-3 bg-emerald-50 rounded-xl flex items-start gap-2">
                <span className="text-emerald-500 text-lg flex-shrink-0">🔒</span>
                <div>
                  <p className="text-xs text-emerald-700 font-bold">100% Refund Guarantee</p>
                  <p className="text-xs text-emerald-600">Cancel anytime, full advance back in 5-7 days</p>
                </div>
              </div>
            </div>

            {/* Owner Contact */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-3">Contact Owner</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 font-bold text-lg">
                  {property.owner?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{property.owner?.name}</p>
                  <p className="text-xs text-gray-500">Property Owner</p>
                </div>
              </div>
              <div className="space-y-2">
                {property.owner?.phone && (
                  <a href={`tel:${property.owner.phone}`}
                    className="flex items-center gap-2 w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:border-sky-300 transition">
                    📞 {property.owner.phone}
                  </a>
                )}
                {hasValidPhone ? (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-semibold hover:bg-emerald-600 transition">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    WhatsApp Owner (+91 {rawPhone.slice(-10)})
                  </a>
                ) : (
                  <div className="flex items-center gap-2 w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-400 cursor-not-allowed">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    WhatsApp not available
                  </div>
                )}
                {!property.owner?.phone && (
                  <p className="text-xs text-gray-400 text-center">Owner hasn't added a phone number yet</p>
                )}
              </div>
            </div>

            {/* Monthly Payment Options */}
            <MonthlyPaymentWidget
              monthly={property.pricing?.monthly || 0}
              deposit={property.pricing?.deposit || 0}
            />

            {/* Move-in Checklist */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-900 mb-3">📋 Move-in Checklist</h3>
              <div className="space-y-2 text-sm text-gray-600">
                {['Verify owner ID (Aadhaar/PAN)', 'Check all amenities working', 'Take photos of existing damage', 'Get rent agreement signed', 'Save owner WhatsApp number', 'Note meter readings'].map(item => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="text-emerald-500 flex-shrink-0">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 360° Virtual Tour Modal */}
      {show360 && property.media?.virtualTour && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="flex items-center justify-between px-5 py-3 bg-black/80">
            <div className="flex items-center gap-2 text-white">
              <span className="text-xl">🔄</span>
              <span className="font-bold">360° Virtual Tour — {property.name}</span>
            </div>
            <button onClick={() => setShow360(false)}
              className="text-white/70 hover:text-white text-2xl font-bold px-3">✕</button>
          </div>
          <div className="flex-1 flex items-center justify-center bg-black">
            <video
              src={property.media.virtualTour.startsWith('http')
                ? property.media.virtualTour
                : `http://localhost:5000${property.media.virtualTour}`}
              controls
              autoPlay
              className="max-w-full max-h-full rounded-xl"
              style={{ maxHeight: 'calc(100vh - 60px)' }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
          <p className="text-center text-white/40 text-xs py-2">
            Tip: Use a 360° video player app for full immersive experience
          </p>
        </div>
      )}

      {/* Booking Modal */}
      {showBooking && (
        <BookingModal
          property={property}
          bookingType={bookingType}
          onClose={() => setShowBooking(false)}
        />
      )}

      {/* ── ML Similar Properties ── */}
      <div className="max-w-7xl mx-auto px-4 pb-10">
        <RecommendationWidget
          city={property.address?.city}
          budget={Math.round(property.pricing?.monthly * 1.3)}
          type={property.type}
          excludeId={property._id}
          title="🏠 Similar Properties You May Like"
          subtitle={`More ${property.type}s in ${property.address?.city} matched by ML`}
          layout="horizontal"
        />
      </div>
    </div>
  );
};

export default PropertyDetails;
