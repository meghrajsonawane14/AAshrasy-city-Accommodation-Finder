// pages/Home.jsx - Landing page with full multilingual support
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getPlatformStats, getFeaturedProperties } from '../utils/api';
import { useLang } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&h=350&fit=crop',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=350&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=350&fit=crop',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=350&fit=crop',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&h=350&fit=crop',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=350&fit=crop',
];

const Home = () => {
  const [stats, setStats] = useState({ totalProperties: 0, totalCities: 0, totalTenants: 0 });
  const [featured, setFeatured] = useState([]);
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const navigate = useNavigate();
  const { lang } = useLang();
  const t = useT(lang).home;
  const tCommon = useT(lang).common;

  useEffect(() => {
    getPlatformStats()
      .then(res => setStats(res.data.stats || {}))
      .catch(() => setStats({ totalProperties: 120, totalCities: 15, totalTenants: 1800 }));

    getFeaturedProperties()
      .then(res => setFeatured(res.data.properties || []))
      .catch(() => setFeatured([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity) params.set('city', searchCity);
    if (searchType) params.set('type', searchType);
    navigate(`/search?${params.toString()}`);
  };

  const categories = [
    { type: 'PG', icon: '🏠', label: 'PG', desc: 'Paying Guest', color: 'from-sky-400 to-sky-600' },
    { type: 'Hostel', icon: '🏨', label: 'Hostel', desc: 'Shared Rooms', color: 'from-purple-400 to-purple-600' },
    { type: 'Flat', icon: '🏢', label: 'Flat', desc: 'Full Apartment', color: 'from-emerald-400 to-emerald-600' },
    { type: 'Cot', icon: '🛏️', label: 'Cot Basis', desc: 'Budget Beds', color: 'from-amber-400 to-amber-600' },
  ];

  const features = [
    { icon: '✅', title: 'Verified Listings', desc: 'Every property is physically verified by our team with ID proof and photo evidence.' },
    { icon: '📸', title: 'Real Photos & 360° Tours', desc: 'No stock images. See actual rooms with date-stamped photos and virtual tours.' },
    { icon: '💰', title: 'Transparent Pricing', desc: 'All-inclusive rent shown upfront. No hidden charges, no surprises.' },
    { icon: '🔄', title: 'Full Refund Guarantee', desc: 'Cancel anytime and get your full advance back. Zero risk booking.' },
    { icon: '🛡️', title: 'Safe for Women', desc: 'Special verified listings with CCTV, female warden, and safety checks.' },
    { icon: '💬', title: 'Instant WhatsApp', desc: 'Contact owners directly via WhatsApp. No middlemen, no delays.' },
    { icon: '🎯', title: 'VibeMatch Score', desc: 'AI-powered compatibility score showing how well a property fits your lifestyle.' },
    { icon: '🤝', title: 'Roommate Matching', desc: 'Find compatible roommates based on lifestyle, schedule, and preferences.' },
  ];

  const steps = [
    { step: '01', title: 'Search & Filter', desc: 'Enter your city, budget, and preferences. Use smart filters for gender, amenities, and lifestyle.' },
    { step: '02', title: 'View & Compare', desc: 'See real photos, 360° tours, genuine reviews, and VibeMatch scores for each property.' },
    { step: '03', title: 'Book Securely', desc: 'Pay just 30% advance via Razorpay. Your money is 100% safe with our refund guarantee.' },
    { step: '04', title: 'Move In Happy', desc: 'Get your digital rent agreement, move-in checklist, and owner contact instantly.' },
  ];

  const typeColors = { PG: 'bg-sky-100 text-sky-700', Hostel: 'bg-purple-100 text-purple-700', Flat: 'bg-emerald-100 text-emerald-700', Cot: 'bg-amber-100 text-amber-700' };

  return (
    <div className="min-h-screen">
      {/* ── HERO ── */}
      <section className="hero-bg text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            {t.badge}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            {t.heroTitle}<br />
            <span className="text-emerald-300">{t.heroHighlight}</span> Today
          </h1>
          <p className="text-lg md:text-xl mb-10 max-w-2xl mx-auto text-sky-100">
            {t.heroSub}
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-2xl">
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchCity}
                onChange={e => setSearchCity(e.target.value)}
                className="flex-1 px-4 py-3 text-gray-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-300"
              />
              <select
                value={searchType}
                onChange={e => setSearchType(e.target.value)}
                className="px-4 py-3 text-gray-700 text-sm rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-300 bg-gray-50"
              >
                <option value="">{t.allTypes}</option>
                <option value="PG">PG</option>
                <option value="Hostel">Hostel</option>
                <option value="Flat">Flat</option>
                <option value="Cot">Cot Basis</option>
              </select>
              <button type="submit" className="px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition shadow-md whitespace-nowrap">
                {t.searchBtn}
              </button>
            </div>
          </form>

          <p className="text-sky-200 text-xs mt-4">
            Popular: Pune · Mumbai · Bangalore · Hyderabad · Chennai · Delhi
          </p>
        </div>
      </section>

      {/* ── DYNAMIC STATS ── */}
      <section className="bg-white border-b border-gray-100 py-10">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-sky-600">
              {(stats.totalProperties || 0).toLocaleString('en-IN')}+
            </div>
            <p className="text-gray-500 text-sm mt-1 font-medium">{t.verifiedProps}</p>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-emerald-600">
              {(stats.totalTenants || 0).toLocaleString('en-IN')}+
            </div>
            <p className="text-gray-500 text-sm mt-1 font-medium">{t.happyTenants}</p>
          </div>
          <div>
            <div className="text-3xl md:text-4xl font-extrabold text-amber-600">
              {stats.totalCities || 0}+
            </div>
            <p className="text-gray-500 text-sm mt-1 font-medium">{t.citiesCovered}</p>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">{t.browseCategory}</h2>
          <p className="text-center text-gray-500 mb-10 text-sm">{t.browseSub}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map(cat => (
              <Link key={cat.type} to={`/search?type=${cat.type}`}
                className="group bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-md transition card-hover">
                <div className={`w-14 h-14 bg-gradient-to-br ${cat.color} rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <h3 className="font-bold text-gray-900">{cat.label}</h3>
                <p className="text-xs text-gray-500 mt-1">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{t.featured}</h2>
              <p className="text-gray-500 text-sm mt-1">{t.featuredSub}</p>
            </div>
            <Link to="/search" className="text-sky-600 font-semibold text-sm hover:underline">
              {t.viewAll}
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {featured.map((p, idx) => {
                const imgUrl = p.media?.photos?.[0]?.url
                  ? (p.media.photos[0].url.startsWith('http') ? p.media.photos[0].url : `http://localhost:5000${p.media.photos[0].url}`)
                  : PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length];
                return (
                  <Link key={p._id} to={`/property/${p._id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 card-hover">
                    <div className="relative h-48 overflow-hidden bg-gray-100">
                      <img src={imgUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { e.target.src = PLACEHOLDER_IMAGES[idx % PLACEHOLDER_IMAGES.length]; }} />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${typeColors[p.type] || 'bg-gray-100 text-gray-700'}`}>{p.type}</span>
                        {p.verificationStatus === 'Verified' && (
                          <span className="px-2.5 py-1 bg-emerald-500 text-white rounded-full text-xs font-semibold">✓ Verified</span>
                        )}
                      </div>
                      <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full text-xs font-bold text-sky-600 shadow-sm">
                        {p.vibeScore || 80}% Vibe
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{p.name}</h3>
                      <p className="text-xs text-gray-500 mt-1">📍 {p.address?.area}, {p.address?.city}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className="text-lg font-bold text-gray-900">₹{p.pricing?.monthly?.toLocaleString('en-IN')}</span>
                          <span className="text-xs text-gray-400">/mo</span>
                        </div>
                        <span className="text-xs text-sky-600 font-medium">{t.viewDetails}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">{t.howTitle}</h2>
          <p className="text-center text-gray-500 mb-12 text-sm">{t.howSub}</p>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.step} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-sky-200 to-transparent z-0"></div>
                )}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg mb-4 shadow-md">
                    {s.step}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY AASHRAY ── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-3">{t.whyTitle}</h2>
          <p className="text-center text-gray-500 mb-12 text-sm">{t.whySub}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(f => (
              <div key={f.title} className="p-5 rounded-2xl border border-gray-100 hover:border-sky-200 hover:shadow-md transition bg-white">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-bold text-gray-900 text-sm mb-2">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="py-16 bg-gradient-to-br from-sky-50 to-emerald-50">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.aboutTitle}</h2>
          <p className="text-gray-600 leading-relaxed mb-6">{t.aboutText}</p>
          <div className="flex flex-wrap justify-center gap-6 text-sm font-medium text-gray-700">
            <span className="flex items-center gap-2">🎓 Built for Students</span>
            <span className="flex items-center gap-2">💼 Trusted by Professionals</span>
            <span className="flex items-center gap-2">👨‍👩‍👧 Safe for Families</span>
            <span className="flex items-center gap-2">🛡️ Women-First Safety</span>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{t.contactTitle}</h2>
          <p className="text-gray-500 mb-8 text-sm">{t.contactSub}</p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: '📞', label: 'Call Us', value: '1800-AASHRAY', sub: 'Toll-free, 24/7' },
              { icon: '📧', label: 'Email Us', value: 'help@aashray.in', sub: 'Reply within 2 hours' },
              { icon: '💬', label: 'WhatsApp', value: '+91-9876543210', sub: 'Instant support' },
            ].map(c => (
              <div key={c.label} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="text-3xl mb-2">{c.icon}</div>
                <p className="text-xs text-gray-500 font-medium">{c.label}</p>
                <p className="font-bold text-gray-900 mt-1">{c.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="hero-bg text-white py-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">{t.ctaTitle}</h2>
          <p className="text-sky-100 mb-8">Join {(stats.totalTenants || 1800).toLocaleString('en-IN')}+ happy tenants who found their perfect room on AAshray</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/search" className="px-8 py-4 bg-white text-sky-600 rounded-2xl font-bold hover:bg-gray-50 transition shadow-lg">
              {t.ctaBtn1}
            </Link>
            <Link to="/register" className="px-8 py-4 bg-white/10 border border-white/30 text-white rounded-2xl font-bold hover:bg-white/20 transition">
              {t.ctaBtn2}
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="text-white font-bold text-lg">AAshray</span>
          </div>
          <p className="text-sm">© 2026 AAshray. All rights reserved. Made with ❤️ for students and working professionals across India.</p>
          <div className="flex justify-center gap-6 mt-4 text-xs">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#contact" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
