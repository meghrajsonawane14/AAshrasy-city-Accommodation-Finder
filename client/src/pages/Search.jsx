// pages/Search.jsx - Full search page with filters, pagination, and property grid
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import FilterPanel from '../components/FilterPanel';
import RecommendationWidget from '../components/RecommendationWidget';
import { getProperties, saveSearchHistory } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { lang } = useLang();
  const t = useT(lang).search;
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    type: searchParams.get('type') || '',
    gender: '',
    minPrice: 0,
    maxPrice: 30000,
    sort: '',
    veg: '',
    noAlcohol: '',
    noSmoking: '',
    nightShift: '',
    womenFriendly: '',
    amenities: []
  });

  const [cityInput, setCityInput] = useState(filters.city);

  useEffect(() => {
    fetchProperties();
  }, [filters, page]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.city)              params.city          = filters.city;
      if (filters.type)              params.type          = filters.type;
      if (filters.gender)            params.gender        = filters.gender;
      if (filters.maxPrice < 30000)  params.maxPrice      = filters.maxPrice;
      if (filters.minPrice > 0)      params.minPrice      = filters.minPrice;
      if (filters.sort)              params.sort          = filters.sort;
      if (filters.veg === 'true')         params.veg          = 'true';
      if (filters.noAlcohol === 'true')   params.noAlcohol    = 'true';
      if (filters.noSmoking === 'true')   params.noSmoking    = 'true';
      if (filters.nightShift === 'true')  params.nightShift   = 'true';
      if (filters.womenFriendly === 'true') params.womenFriendly = 'true';
      // ✅ Send amenities as comma-separated string
      if (filters.amenities?.length > 0)  params.amenities = filters.amenities.join(',');

      const res = await getProperties(params);
      setProperties(res.data.properties || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);

      // Save search history for logged-in users (powers "Similar to Me")
      if (user && (filters.city || filters.type)) {
        saveSearchHistory({ city: filters.city, type: filters.type, budget: filters.maxPrice }).catch(() => {});
      }
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ city: '', type: '', gender: '', minPrice: 0, maxPrice: 30000, sort: '', veg: '', noAlcohol: '', noSmoking: '', nightShift: '', womenFriendly: '', amenities: [] });
    setCityInput('');
    setPage(1);
  };

  const handleCitySearch = (e) => {
    e.preventDefault();
    updateFilters({ city: cityInput });
  };

  const activeFilterCount = [
    filters.type, filters.gender,
    filters.veg, filters.noAlcohol, filters.noSmoking,
    filters.nightShift, filters.womenFriendly
  ].filter(Boolean).length + (filters.amenities?.length || 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <form onSubmit={handleCitySearch} className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search by city (e.g. Pune, Mumbai, Bangalore)"
                value={cityInput}
                onChange={e => setCityInput(e.target.value)}
                className="flex-1 bg-transparent text-sm focus:outline-none text-gray-700"
              />
            </div>
            <button type="submit" className="px-5 py-2.5 bg-sky-600 text-white rounded-xl text-sm font-semibold hover:bg-sky-700 transition">
              Search
            </button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition flex items-center gap-2 ${showFilters ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-gray-700 border-gray-200 hover:border-sky-300'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              {t.filters} {activeFilterCount > 0 && <span className="bg-white text-sky-600 w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold">{activeFilterCount}</span>}
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filter Sidebar - Desktop */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-36">
              <FilterPanel filters={filters} onChange={updateFilters} onClear={clearFilters} />
            </div>
          </div>

          {/* Mobile Filter Panel */}
          {showFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
              <div className="absolute right-0 top-0 bottom-0 w-80 bg-white overflow-y-auto p-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">{t.filters}</h3>
                  <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-gray-100 rounded-lg">✕</button>
                </div>
                <FilterPanel filters={filters} onChange={(f) => { updateFilters(f); }} onClear={clearFilters} />
              </div>
            </div>
          )}

          {/* Results */}
          <div className="flex-1 min-w-0">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="font-bold text-gray-900 text-lg">
                  {filters.city ? `${t.title} ${filters.city}` : t.allProps}
                  {filters.type && ` · ${filters.type}`}
                </h1>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <p className="text-sm text-gray-500">
                    {loading ? t.searching : `${total} ${t.found}`}
                  </p>
                  {/* Active filter chips */}
                  {filters.amenities?.map(a => (
                    <span key={a} className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold flex items-center gap-1">
                      {a}
                      <button onClick={() => updateFilters({ amenities: filters.amenities.filter(x => x !== a) })}
                        className="hover:text-emerald-900 font-bold">×</button>
                    </span>
                  ))}
                  {filters.veg === 'true' && <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-semibold">🥗 Veg</span>}
                  {filters.nightShift === 'true' && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">🌙 Night Shift</span>}
                  {filters.womenFriendly === 'true' && <span className="px-2 py-0.5 bg-pink-100 text-pink-700 rounded-full text-xs font-semibold">🛡️ Women-Friendly</span>}
                  {activeFilterCount > 0 && (
                    <button onClick={clearFilters} className="text-xs text-red-500 hover:underline font-medium">{t.clearAll}</button>
                  )}
                </div>
              </div>
              {/* Quick type filters */}
              <div className="hidden sm:flex gap-2 flex-shrink-0">
                {['PG', 'Hostel', 'Flat', 'Cot'].map(typeOpt => (
                  <button key={typeOpt} onClick={() => updateFilters({ type: filters.type === typeOpt ? '' : typeOpt })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${filters.type === typeOpt ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-gray-600 border-gray-200 hover:border-sky-300'}`}>
                    {typeOpt}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Feature Banners ── */}
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              <div className="flex items-center gap-3 bg-gradient-to-r from-sky-50 to-sky-100 border border-sky-200 rounded-2xl px-4 py-3">
                <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow">
                  <span className="text-white text-lg">🎯</span>
                </div>
                <div>
                  <p className="font-bold text-sky-800 text-sm">{t.vibeTitle}</p>
                  <p className="text-xs text-sky-600 leading-relaxed">{t.vibeSub}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-2xl px-4 py-3">
                <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow">
                  <span className="text-white text-lg">🏠</span>
                </div>
                <div>
                  <p className="font-bold text-purple-800 text-sm">{t.trialTitle}</p>
                  <p className="text-xs text-purple-600 leading-relaxed">{t.trialSub}</p>
                </div>
              </div>
            </div>

            {/* ── ML Recommendations (shown when city or type is set) ── */}
            {(filters.city || filters.type) && (
              <div className="mb-6">
                <RecommendationWidget
                  city={filters.city}
                  budget={filters.maxPrice || 15000}
                  type={filters.type}
                  gender={filters.gender}
                  title={t.mlTitle}
                  subtitle={`Top matches in ${filters.city || 'India'} by budget, location & category`}
                  layout="horizontal"
                />
              </div>
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                    <div className="h-44 bg-gray-200"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-gray-100">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{t.noResults}</h3>
                <p className="text-gray-500 text-sm mb-6">
                  {t.noResultsSub}
                </p>
                <button onClick={clearFilters} className="px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition">
                  {t.clearFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
                  {properties.map(p => <PropertyCard key={p._id} property={p} />)}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                      className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium disabled:opacity-40 hover:border-sky-300 transition">
                      {t.prev}
                    </button>
                    {[...Array(Math.min(pages, 5))].map((_, i) => {
                      const p = i + 1;
                      return (
                        <button key={p} onClick={() => setPage(p)}
                          className={`w-10 h-10 rounded-xl text-sm font-semibold transition ${page === p ? 'bg-sky-600 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:border-sky-300'}`}>
                          {p}
                        </button>
                      );
                    })}
                    <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                      className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium disabled:opacity-40 hover:border-sky-300 transition">
                      {t.next}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;
