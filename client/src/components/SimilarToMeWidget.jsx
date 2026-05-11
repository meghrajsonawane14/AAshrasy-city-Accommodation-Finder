// components/SimilarToMeWidget.jsx - "Similar to me" recommendations from search history
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSimilarToMe } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=300&h=180&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300&h=180&fit=crop',
];

const TYPE_COLORS = {
  PG: 'bg-sky-100 text-sky-700', Hostel: 'bg-purple-100 text-purple-700',
  Flat: 'bg-emerald-100 text-emerald-700', Cot: 'bg-amber-100 text-amber-700',
};

const SimilarToMeWidget = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [profile, setProfile]       = useState(null);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    getSimilarToMe()
      .then(r => { setProperties(r.data.properties || []); setProfile(r.data.profile); })
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;
  if (!loading && properties.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
            🧠 Similar to You
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Based on your searches
            {profile?.topCity && ` in ${profile.topCity}`}
            {profile?.topType && ` for ${profile.topType}`}
            {profile?.budget  && ` under ₹${profile.budget.toLocaleString('en-IN')}`}
          </p>
        </div>
        <Link to="/search" className="text-xs text-sky-600 font-semibold hover:underline">See all →</Link>
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-44 bg-gray-100 rounded-xl animate-pulse">
              <div className="h-24 bg-gray-200 rounded-t-xl" />
              <div className="p-2 space-y-1.5">
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {properties.map((p, idx) => {
            const imgUrl = p.media?.photos?.[0]?.url
              ? (p.media.photos[0].url.startsWith('http') ? p.media.photos[0].url : `http://localhost:5000${p.media.photos[0].url}`)
              : PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length];

            return (
              <Link key={p._id} to={`/property/${p._id}`}
                className="flex-shrink-0 w-44 rounded-xl overflow-hidden border border-gray-100 hover:border-sky-200 hover:shadow-md transition bg-white group">
                <div className="relative h-24 overflow-hidden bg-gray-100">
                  <img src={imgUrl} alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={e => { e.target.src = PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length]; }} />
                  <span className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-xs font-bold ${TYPE_COLORS[p.type] || 'bg-gray-100 text-gray-600'}`}>
                    {p.type}
                  </span>
                </div>
                <div className="p-2">
                  <p className="text-xs font-semibold text-gray-900 line-clamp-1">{p.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">📍 {p.address?.area}, {p.address?.city}</p>
                  <p className="text-sm font-bold text-gray-900 mt-1.5">
                    ₹{p.pricing?.monthly?.toLocaleString('en-IN')}
                    <span className="text-xs text-gray-400 font-normal">/mo</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Profile hint */}
      {profile && profile.historyCount === 0 && (
        <p className="text-xs text-gray-400 mt-3 text-center">
          Search for properties to get personalised recommendations 🔍
        </p>
      )}
    </div>
  );
};

export default SimilarToMeWidget;
