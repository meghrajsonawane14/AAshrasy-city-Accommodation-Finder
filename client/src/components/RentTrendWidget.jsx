// components/RentTrendWidget.jsx - Rent trend chart for a city/type
import { useState, useEffect } from 'react';
import { getRentTrend } from '../utils/api';

const RentTrendWidget = ({ city, type }) => {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!city) { setLoading(false); return; }
    getRentTrend({ city, type })
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [city, type]);

  if (loading) return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
      <div className="flex items-end gap-1 h-20">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex-1 bg-gray-200 rounded-t" style={{ height: `${40 + i * 8}%` }} />
        ))}
      </div>
    </div>
  );

  if (!data || !data.chartData) return null;

  const { chartData, trend, trendLabel, trendColor, stats, insight, changePct } = data;

  // Bar chart — normalize heights
  const maxAvg = Math.max(...chartData.map(d => d.avg));
  const minAvg = Math.min(...chartData.map(d => d.avg));
  const range  = maxAvg - minAvg || 1;

  const barColor = trend === 'rising' ? '#ef4444' : trend === 'falling' ? '#10b981' : '#0ea5e9';
  const bgColor  = trend === 'rising' ? 'bg-red-50 border-red-100' : trend === 'falling' ? 'bg-emerald-50 border-emerald-100' : 'bg-sky-50 border-sky-100';
  const textColor = trend === 'rising' ? 'text-red-600' : trend === 'falling' ? 'text-emerald-600' : 'text-sky-600';
  const trendIcon = trend === 'rising' ? '📈' : trend === 'falling' ? '📉' : '📊';

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
            {trendIcon} Rent Trend in {city}{type ? ` · ${type}` : ''}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">Last 6 months · {stats.count} listings</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${bgColor} ${textColor}`}>
          {trendLabel}
        </span>
      </div>

      {/* Bar Chart */}
      <div className="flex items-end gap-1.5 h-24 mb-3">
        {chartData.map((d, i) => {
          const heightPct = 20 + ((d.avg - minAvg) / range) * 75;
          const isLast = i === chartData.length - 1;
          return (
            <div key={d.label} className="flex-1 flex flex-col items-center gap-1 group relative">
              {/* Tooltip */}
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition whitespace-nowrap z-10 pointer-events-none">
                ₹{d.avg.toLocaleString('en-IN')}
              </div>
              <div
                className="w-full rounded-t-lg transition-all duration-500"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: isLast ? barColor : `${barColor}80`,
                  minHeight: '8px'
                }}
              />
            </div>
          );
        })}
      </div>

      {/* X-axis labels */}
      <div className="flex gap-1.5 mb-4">
        {chartData.map(d => (
          <div key={d.label} className="flex-1 text-center text-xs text-gray-400 truncate">{d.label}</div>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'Avg Rent', value: `₹${stats.avg.toLocaleString('en-IN')}` },
          { label: 'Lowest',   value: `₹${stats.min.toLocaleString('en-IN')}` },
          { label: 'Highest',  value: `₹${stats.max.toLocaleString('en-IN')}` },
        ].map(s => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-2 text-center">
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className="text-sm font-bold text-gray-800 mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Insight */}
      <div className={`p-3 rounded-xl border text-xs font-medium ${bgColor} ${textColor}`}>
        💡 {insight}
      </div>
    </div>
  );
};

export default RentTrendWidget;
