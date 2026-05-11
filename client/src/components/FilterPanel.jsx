// components/FilterPanel.jsx - Smart filter sidebar for search page
const FilterPanel = ({ filters, onChange, onClear }) => {
  const amenityOptions = ['AC', 'WiFi', 'Food', 'Laundry', 'CCTV', 'Parking', 'Gym', 'Fridge', 'Geyser', 'TV'];

  const toggle = (key, value) => {
    const current = filters[key] || [];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onChange({ [key]: updated });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-900">Filters</h3>
        <button onClick={onClear} className="text-xs text-sky-600 font-medium hover:underline">Clear all</button>
      </div>

      {/* Property Type */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Property Type</p>
        <div className="grid grid-cols-2 gap-2">
          {['PG', 'Hostel', 'Flat', 'Cot'].map(t => (
            <button key={t}
              onClick={() => onChange({ type: filters.type === t ? '' : t })}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                filters.type === t ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-gray-600 border-gray-200 hover:border-sky-300'
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Gender */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">For</p>
        <div className="grid grid-cols-3 gap-2">
          {[{ v: 'Boys', icon: '👦' }, { v: 'Girls', icon: '👧' }, { v: 'Family', icon: '👨‍👩‍👧' }].map(g => (
            <button key={g.v}
              onClick={() => onChange({ gender: filters.gender === g.v ? '' : g.v })}
              className={`py-2 px-2 rounded-xl text-xs font-semibold border transition flex flex-col items-center gap-0.5 ${
                filters.gender === g.v ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-gray-600 border-gray-200 hover:border-sky-300'
              }`}>
              <span>{g.icon}</span>
              <span>{g.v}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Budget: ₹{(filters.minPrice || 0).toLocaleString('en-IN')} – ₹{(filters.maxPrice || 30000).toLocaleString('en-IN')}
        </p>
        <div className="space-y-2">
          <input type="range" min="0" max="30000" step="500"
            value={filters.maxPrice || 30000}
            onChange={e => onChange({ maxPrice: +e.target.value })}
            className="w-full accent-sky-600" />
          <div className="flex justify-between text-xs text-gray-400">
            <span>₹0</span><span>₹30,000</span>
          </div>
        </div>
      </div>

      {/* Sort */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Sort By</p>
        <select
          value={filters.sort || ''}
          onChange={e => onChange({ sort: e.target.value })}
          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 bg-white"
        >
          <option value="">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* Amenities */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Amenities</p>
        <div className="flex flex-wrap gap-2">
          {amenityOptions.map(a => {
            const selected = (filters.amenities || []).includes(a);
            return (
              <button key={a} onClick={() => toggle('amenities', a)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  selected ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300'
                }`}>
                {a}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rules / Lifestyle */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Lifestyle</p>
        <div className="space-y-2">
          {[
            { key: 'veg', label: '🥗 Veg Only' },
            { key: 'noAlcohol', label: '🚫 No Alcohol' },
            { key: 'noSmoking', label: '🚭 No Smoking' },
            { key: 'nightShift', label: '🌙 Night Shift Friendly' },
            { key: 'womenFriendly', label: '🛡️ Women-Friendly Verified' },
          ].map(rule => (
            <label key={rule.key} className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox"
                checked={!!filters[rule.key]}
                onChange={e => onChange({ [rule.key]: e.target.checked ? 'true' : '' })}
                className="w-4 h-4 accent-sky-600 rounded" />
              <span className="text-sm text-gray-700 group-hover:text-sky-600 transition">{rule.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
