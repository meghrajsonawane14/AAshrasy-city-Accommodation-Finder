// components/PropertyCard.jsx - Consistent property card design
import { Link } from 'react-router-dom';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500&h=300&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&h=300&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500&h=300&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=500&h=300&fit=crop',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=500&h=300&fit=crop',
];

const getImg = (id) =>
  PLACEHOLDER_IMAGES[(id?.charCodeAt(id.length - 1) || 0) % PLACEHOLDER_IMAGES.length];

const TYPE_COLORS = {
  PG:     'bg-sky-100 text-sky-700',
  Hostel: 'bg-purple-100 text-purple-700',
  Flat:   'bg-emerald-100 text-emerald-700',
  Cot:    'bg-amber-100 text-amber-700',
};

const GENDER_ICON = { Boys: '👦', Girls: '👧', Family: '👨‍👩‍👧' };

/* ── Star row ── */
const Stars = ({ rating }) => {
  const n = Math.round(rating || 0);
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-3 h-3 ${i <= n ? 'text-amber-400' : 'text-gray-200'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
      <span className="text-xs text-gray-400 ml-1">({(rating || 0).toFixed(1)})</span>
    </div>
  );
};

/* ── Vibe score pill ── */
const VibePill = ({ score }) => {
  const s = score || 70;
  const color =
    s >= 85 ? 'bg-emerald-100 text-emerald-700' :
    s >= 70 ? 'bg-sky-100 text-sky-700' :
    s >= 55 ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-600';
  const label =
    s >= 85 ? 'Excellent' :
    s >= 70 ? 'Good' :
    s >= 55 ? 'Fair' : 'Low';
  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${color}`}>
      🎯 {s}% <span className="font-medium">{label}</span>
    </div>
  );
};

const PropertyCard = ({ property }) => {
  const {
    _id, name, type, gender, address, pricing,
    amenities, media, ratings, vibeScore,
    verificationStatus, womenFriendly, availability,
  } = property;

  const imgUrl = media?.photos?.[0]?.url
    ? (media.photos[0].url.startsWith('http')
        ? media.photos[0].url
        : `http://localhost:5000${media.photos[0].url}`)
    : getImg(_id);

  const monthly   = pricing?.monthly || 0;
  const trialCost = Math.round(monthly * 0.1);
  const isBooked  = availability?.status === 'Booked';

  return (
    <Link to={`/property/${_id}`} className="block h-full">
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">

        {/* ── IMAGE (fixed height 180px) ── */}
        <div className="relative w-full h-44 flex-shrink-0 overflow-hidden bg-gray-100">
          <img
            src={imgUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={e => { e.target.src = getImg(_id); }}
          />

          {/* Top-left badges */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1">
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold shadow-sm ${TYPE_COLORS[type] || 'bg-gray-100 text-gray-700'}`}>
              {type}
            </span>
            {verificationStatus === 'Verified' && (
              <span className="px-2 py-0.5 bg-emerald-500 text-white rounded-full text-xs font-bold shadow-sm">
                ✓ Verified
              </span>
            )}
            {womenFriendly?.isVerified && (
              <span className="px-2 py-0.5 bg-pink-500 text-white rounded-full text-xs font-bold shadow-sm">
                🛡️ Safe
              </span>
            )}
          </div>

          {/* Top-right: Trial cost */}
          <div className="absolute top-2 right-2 bg-purple-600 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-md">
            Trial ₹{trialCost.toLocaleString('en-IN')}
          </div>

          {/* Booked overlay */}
          {isBooked && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-red-500 text-white px-4 py-1.5 rounded-full font-bold text-sm">
                Booked
              </span>
            </div>
          )}
        </div>

        {/* ── CONTENT ── */}
        <div className="flex flex-col flex-1 p-4 gap-2">

          {/* Name + gender */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 flex-1">
              {name}
            </h3>
            <span className="text-base flex-shrink-0 mt-0.5">
              {GENDER_ICON[gender] || '🏠'}
            </span>
          </div>

          {/* Location */}
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/>
            </svg>
            <span className="truncate">{address?.area}, {address?.city}</span>
          </p>

          {/* Stars */}
          <Stars rating={ratings?.overall} />

          {/* Amenities */}
          {amenities?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {amenities.slice(0, 3).map(a => (
                <span key={a} className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full border border-gray-100">
                  {a}
                </span>
              ))}
              {amenities.length > 3 && (
                <span className="text-xs text-gray-400">+{amenities.length - 3}</span>
              )}
            </div>
          )}

          {/* Spacer pushes price to bottom */}
          <div className="flex-1" />

          {/* ── PRICE + VIBE ROW ── */}
          <div className="pt-2 border-t border-gray-50">
            <div className="flex items-end justify-between gap-2">
              {/* Price block */}
              <div>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-xl font-extrabold text-gray-900">
                    ₹{monthly.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-gray-400">/mo</span>
                </div>
                {pricing?.allInclusive && (
                  <p className="text-xs text-emerald-600 font-medium leading-tight">All-inclusive</p>
                )}
                <p className="text-xs text-purple-600 font-medium leading-tight">
                  Try 3 days @ ₹{trialCost.toLocaleString('en-IN')}
                </p>
              </div>

              {/* VibeMatch pill */}
              <VibePill score={vibeScore} />
            </div>
          </div>

        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
