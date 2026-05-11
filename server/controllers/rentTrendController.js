// controllers/rentTrendController.js - Rent trend analysis for a city/area
const Property = require('../models/Property');
const Booking  = require('../models/Booking');

// GET /api/rent-trend?city=Pune&type=PG
exports.getRentTrend = async (req, res) => {
  try {
    const { city, type, area } = req.query;
    if (!city) return res.status(400).json({ success: false, message: 'city is required' });

    const baseQuery = { isActive: true };
    if (city) baseQuery['address.city'] = new RegExp(city, 'i');
    if (area) baseQuery['address.area'] = new RegExp(area, 'i');
    if (type) baseQuery.type = type;

    // ── Fetch all matching properties ──
    const properties = await Property.find(baseQuery).select('pricing.monthly createdAt type address.area');

    if (properties.length === 0) {
      return res.json({ success: true, trend: 'stable', data: [], insight: `No data available for ${city}` });
    }

    // ── Group by month (last 6 months) ──
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }),
        year:  d.getFullYear(),
        month: d.getMonth(),
        rents: []
      });
    }

    // Assign each property to its listing month
    properties.forEach(p => {
      const d = new Date(p.createdAt);
      const slot = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth());
      if (slot) slot.rents.push(p.pricing.monthly);
    });

    // Fill months with no data using the overall average
    const overallAvg = Math.round(
      properties.reduce((s, p) => s + p.pricing.monthly, 0) / properties.length
    );

    // Build chart data — use overall avg for empty months
    const chartData = months.map(m => ({
      label: m.label,
      avg: m.rents.length > 0
        ? Math.round(m.rents.reduce((a, b) => a + b, 0) / m.rents.length)
        : overallAvg,
      count: m.rents.length
    }));

    // ── Trend calculation ──
    const first3 = chartData.slice(0, 3).map(d => d.avg);
    const last3  = chartData.slice(3).map(d => d.avg);
    const avgFirst = first3.reduce((a, b) => a + b, 0) / 3;
    const avgLast  = last3.reduce((a, b) => a + b, 0) / 3;
    const changePct = ((avgLast - avgFirst) / avgFirst) * 100;

    let trend, trendLabel, trendColor, insight;
    if (changePct > 3) {
      trend = 'rising'; trendColor = 'red';
      trendLabel = `↑ Rising ${changePct.toFixed(1)}%`;
      insight = `Rents in ${city} have increased ~${changePct.toFixed(1)}% over the last 3 months. Book soon to lock in current rates!`;
    } else if (changePct < -3) {
      trend = 'falling'; trendColor = 'green';
      trendLabel = `↓ Falling ${Math.abs(changePct).toFixed(1)}%`;
      insight = `Rents in ${city} have dropped ~${Math.abs(changePct).toFixed(1)}% recently. Great time to negotiate!`;
    } else {
      trend = 'stable'; trendColor = 'blue';
      trendLabel = '→ Stable';
      insight = `Rents in ${city} are stable. Average ${type || 'property'} rent is ₹${overallAvg.toLocaleString('en-IN')}/month.`;
    }

    // ── Min / Max / Avg stats ──
    const allRents = properties.map(p => p.pricing.monthly);
    const stats = {
      avg: overallAvg,
      min: Math.min(...allRents),
      max: Math.max(...allRents),
      count: properties.length
    };

    res.json({ success: true, trend, trendLabel, trendColor, changePct: +changePct.toFixed(1), chartData, stats, insight, city, type });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
