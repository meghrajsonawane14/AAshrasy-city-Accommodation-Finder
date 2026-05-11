// components/RecommendationWidget.jsx - ML-powered property recommendations
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecommendations } from '../utils/api';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300&h=180&fit=crop',
];

const typeColors = {
  PG: 'bg-sky-100 text-sky-700',
  Hostel: 'bg-purple-100 text-purple-700',
  Flat: 'bg-emerald-100 text-emerald-700',
  Cot: 'bg-amber-100 text-amber-700',
};

// Circular vibe score mini badge
const VibeBadge = ({ score }) => {
  const s = score || 70;
  const color = s >= 85 ? '#10b981' : s >= 70 ? '#0ea5e9' : s >= 55 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-1">
      <div className="relative w-8 h-8">
        <svg viewBox="0 0 32 32" className="w-8 h-8 -rotate-90">
          <circle cx="16" cy="16" r="12" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle cx="16" cy="16" r="12" fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${(s / 100) * 75.4} 75.4`} strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color }}>
          {s}
        </span>
      </div>
      <span className="text-xs font-semibold" style={{ color }}>Vibe</span>
    </div>
  );
};

const RecommendationWidget = ({
  city = '',
  budget = 10000,
  type = '',
  gender = '',
  amenities = [],
  title = '🎯 Recommended For You',
  subtitle = 'Matched by budget, location & category using ML',
  excludeId = null,
  layout = 'grid'   // 'grid' | 'horizontal'
}) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('');

  useEffect(() => {
    if (!city && !type && !budget) { setLoading(false); return; }

    const params = {};
    if (city)     params.city     = city;
    if (budget)   params.budget   = budget;
    if (type)     params.type     = type;
    if (gender)   params.gender   = gender;

    getRecommendations(params)
      .then(res => {
        const props = (res.data.properties || []).filter(p => p._id !== excludeId);
        setProperties(props.slice(0, layout === 'horizontal' ? 4 : 6));
        setSource(res.data.source || 'db');
      })
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, [city, budget, type, gender]);

  if (!loading && properties.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-base">{title}</h3>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
            {subtitle}
            {source === 'ml' && (
              <span className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-semibold ml-1">
                🤖 ML
              </span>
            )}
          </p>
        </div>
        {city && (
          <Link to={`/search?city=${city}${type ? `&type=${type}` : ''}`}
            className="text-xs text-sky-600 font-semibold hover:underline flex-shrink-0">
            See all →
          </Link>
        )}
      </div>

      {/* Loading skeleton */}
      {loading ? (
        <div className={layout === 'horizontal'
          ? 'flex gap-3 overflow-x-auto pb-1'
          : 'grid grid-cols-2 sm:grid-cols-3 gap-3'}>
          {[...Array(layout === 'horizontal' ? 4 : 6)].map((_, i) => (
            <div key={i} className={`bg-gray-100 rounded-xl animate-pulse flex-shrink-0 ${layout === 'horizontal' ? 'w-44' : ''}`}>
              <div className="h-24 bg-gray-200 rounded-t-xl" />
              <div className="p-2 space-y-1.5">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={layout === 'horizontal'
          ? 'flex gap-3 overflow-x-auto pb-1'
          : 'grid grid-cols-2 sm:grid-cols-3 gap-3'}>
          {properties.map((p, idx) => {
            const imgUrl = p.media?.photos?.[0]?.url
              ? (p.media.photos[0].url.startsWith('http') ? p.media.photos[0].url : `http://localhost:5000${p.media.photos[0].url}`)
              : PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length];

            return (
              <Link key={p._id} to={`/property/${p._id}`}
                className={`group rounded-xl overflow-hidden border border-gray-100 hover:border-sky-200 hover:shadow-md transition bg-white flex-shrink-0 ${layout === 'horizontal' ? 'w-44' : ''}`}>
                {/* Image */}
                <div className="relative h-24 overflow-hidden bg-gray-100">
                  <img src={imgUrl} alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => { e.target.src = PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length]; }} />
                  <div className="absolute top-1.5 left-1.5">
                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${typeColors[p.type] || 'bg-gray-100 text-gray-600'}`}>
                      {p.type}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-2">
                  <p className="text-xs font-semibold text-gray-900 line-clamp-1">{p.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                    📍 {p.address?.area}, {p.address?.city}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-sm font-bold text-gray-900">
                      ₹{p.pricing?.monthly?.toLocaleString('en-IN')}
                      <span className="text-xs text-gray-400 font-normal">/mo</span>
                    </span>
                    <VibeBadge score={p.vibeScore} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecommendationWidget;
