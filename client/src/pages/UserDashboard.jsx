// pages/UserDashboard.jsx - Tenant dashboard: bookings, saved properties, profile
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserBookings, updateProfile } from '../utils/api';
import SimilarToMeWidget from '../components/SimilarToMeWidget';
import { useLang } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

// ── Shared Profile Editor component ──
const ProfileEditor = ({ user, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    name:  user?.name  || '',
    phone: user?.phone || '',
    preferences: {
      tenantType:    user?.preferences?.tenantType    || 'Student',
      budget:        user?.preferences?.budget        || 10000,
      preferredCity: user?.preferences?.preferredCity || '',
      dietType:      user?.preferences?.dietType      || 'Both',
    }
  });

  const inp = "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500";

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await updateProfile(form);
      setMsg('✅ Profile updated successfully!');
      setEditing(false);
      setTimeout(() => { setMsg(''); onUpdate && onUpdate(); }, 1500);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-gray-900 text-lg">👤 Your Profile</h3>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-sky-50 text-sky-700 rounded-xl text-sm font-semibold hover:bg-sky-100 transition">
            ✏️ Edit Profile
          </button>
        )}
      </div>

      {msg && (
        <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${msg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {msg}
        </div>
      )}

      {!editing ? (
        /* ── View Mode ── */
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Full Name',      value: user?.name },
            { label: 'Email',          value: user?.email },
            { label: 'Phone',          value: user?.phone || '—' },
            { label: 'Role',           value: user?.role },
            { label: 'Tenant Type',    value: user?.preferences?.tenantType || '—' },
            { label: 'Budget',         value: user?.preferences?.budget ? `₹${user.preferences.budget.toLocaleString('en-IN')}/month` : '—' },
            { label: 'Preferred City', value: user?.preferences?.preferredCity || '—' },
            { label: 'Diet',           value: user?.preferences?.dietType || '—' },
            { label: 'Member Since',   value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '—' },
          ].map(item => (
            <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="font-medium text-gray-900 text-sm">{item.value}</p>
            </div>
          ))}
        </div>
      ) : (
        /* ── Edit Mode ── */
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                placeholder="Your full name" className={inp} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number</label>
              <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                placeholder="+91 98765 43210" className={inp} />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Preferences</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">I am a</label>
                <select value={form.preferences.tenantType}
                  onChange={e => setForm({...form, preferences: {...form.preferences, tenantType: e.target.value}})}
                  className={inp}>
                  <option value="Student">Student</option>
                  <option value="Working Professional">Working Professional</option>
                  <option value="Family">Family</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Monthly Budget (₹)</label>
                <input type="number" min="1000" value={form.preferences.budget}
                  onChange={e => setForm({...form, preferences: {...form.preferences, budget: +e.target.value}})}
                  placeholder="10000" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Preferred City</label>
                <input value={form.preferences.preferredCity}
                  onChange={e => setForm({...form, preferences: {...form.preferences, preferredCity: e.target.value}})}
                  placeholder="e.g. Pune" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Diet Preference</label>
                <select value={form.preferences.dietType}
                  onChange={e => setForm({...form, preferences: {...form.preferences, dietType: e.target.value}})}
                  className={inp}>
                  <option value="Veg">Veg</option>
                  <option value="Non-veg">Non-veg</option>
                  <option value="Both">Both</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving}
              className="px-6 py-2.5 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition disabled:opacity-60">
              {saving ? 'Saving...' : '💾 Save Changes'}
            </button>
            <button type="button" onClick={() => { setEditing(false); setMsg(''); }}
              className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

const UserDashboard = () => {
  const { user } = useAuth();
  const { lang } = useLang();
  const t = useT(lang);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');

  useEffect(() => {
    getUserBookings()
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const statusColors = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Confirmed: 'bg-emerald-100 text-emerald-700',
    Active: 'bg-sky-100 text-sky-700',
    Completed: 'bg-gray-100 text-gray-700',
    Cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-600 to-emerald-600 text-white py-10 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
              <p className="text-sky-100 text-sm mt-1">{user?.email} · {user?.role}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white p-1.5 rounded-2xl shadow-sm w-fit">
          {['bookings', 'saved', 'profile'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition ${
                activeTab === tab ? 'bg-sky-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab === 'bookings' ? '📋 My Bookings' : tab === 'saved' ? '❤️ Saved' : '👤 Profile'}
            </button>
          ))}
        </div>

        {/* Similar to Me — always visible at top */}
        <div className="mb-6">
          <SimilarToMeWidget />
        </div>

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div>
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div>
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-5xl mb-4">🏠</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No bookings yet</h3>
                <p className="text-gray-500 text-sm mb-6">Start exploring verified PGs, Hostels and Flats near you</p>
                <Link to="/search" className="inline-block px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition">
                  Browse Properties
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map(booking => (
                  <div key={booking._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">{booking.property?.name || 'Property'}</h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[booking.status] || 'bg-gray-100 text-gray-600'}`}>
                            {booking.status}
                          </span>
                          {booking.bookingType === 'Trial' && (
                            <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">Trial</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {booking.property?.address?.area}, {booking.property?.address?.city}
                        </p>
                        <div className="flex flex-wrap gap-4 mt-3 text-sm">
                          <span className="text-gray-600">
                            📅 Move-in: <strong>{new Date(booking.moveInDate).toLocaleDateString('en-IN')}</strong>
                          </span>
                          <span className="text-gray-600">
                            💰 Advance Paid: <strong className="text-emerald-600">₹{booking.payment?.advanceAmount?.toLocaleString('en-IN')}</strong>
                          </span>
                          <span className="text-gray-600">
                            📆 Duration: <strong>{booking.duration} month(s)</strong>
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg font-bold text-gray-900">
                          ₹{booking.payment?.totalRent?.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-gray-400">total rent</p>
                        {booking.status === 'Confirmed' && (
                          <span className="inline-block mt-2 text-xs text-emerald-600 font-medium">✓ Payment Verified</span>
                        )}
                      </div>
                    </div>
                    {booking.cancellation?.refundStatus === 'Processing' && (
                      <div className="mt-3 p-3 bg-amber-50 rounded-xl text-sm text-amber-700">
                        🔄 Refund of ₹{booking.payment?.advanceAmount?.toLocaleString('en-IN')} is being processed (5-7 business days)
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Saved Tab */}
        {activeTab === 'saved' && (
          <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
            <div className="text-5xl mb-4">❤️</div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No saved properties</h3>
            <p className="text-gray-500 text-sm mb-6">Click the heart icon on any property to save it for later</p>
            <Link to="/search" className="inline-block px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition">
              Explore Properties
            </Link>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <ProfileEditor user={user} onUpdate={(updated) => {
            // Refresh page to reflect updated name in header
            window.location.reload();
          }} />
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
