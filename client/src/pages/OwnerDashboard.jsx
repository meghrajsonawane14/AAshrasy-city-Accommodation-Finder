// pages/OwnerDashboard.jsx - Owner dashboard: manage listings, view bookings
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getOwnerProperties, getOwnerBookings, deleteProperty, createProperty, updateProperty, updateProfile } from '../utils/api';

// ── Shared form fields component used by both Add and Edit ──
const PropertyForm = ({ form, setForm, mediaFiles, setMediaFiles, tour360File, setTour360File,
  onSubmit, submitting, onCancel, isEdit }) => {
  const photoRef = useRef();
  const videoRef = useRef();
  const tour360Ref = useRef();

  const handleMediaSelect = (e, kind) => {
    const files = Array.from(e.target.files);
    const newItems = files.map(file => ({
      file, kind, preview: URL.createObjectURL(file), name: file.name
    }));
    setMediaFiles(prev => [...prev, ...newItems]);
    e.target.value = '';
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const inp = "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Property Name *</label>
          <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
            placeholder="e.g. Sunrise PG for Boys" className={inp} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Type *</label>
          <select value={form.type} onChange={e => setForm({...form, type: e.target.value,
            bhk: e.target.value === 'Flat' ? form.bhk : '',
            totalRooms: e.target.value === 'Flat' ? 1 : form.totalRooms})} className={inp}>
            <option value="PG">PG</option>
            <option value="Hostel">Hostel</option>
            <option value="Flat">Flat</option>
            <option value="Cot">Cot Basis</option>
          </select>
        </div>

        {form.type === 'Flat' && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">BHK *</label>
            <select required value={form.bhk} onChange={e => setForm({...form, bhk: e.target.value})} className={inp}>
              <option value="">Select BHK</option>
              <option value="1BHK">1 BHK</option>
              <option value="2BHK">2 BHK</option>
              <option value="3BHK">3 BHK</option>
              <option value="4BHK">4 BHK</option>
              <option value="Studio">Studio</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Gender *</label>
          <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className={inp}>
            <option value="Boys">Boys</option>
            <option value="Girls">Girls</option>
            <option value="Family">Family</option>
          </select>
        </div>

        {form.type !== 'Flat' && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Total Rooms</label>
            <input type="number" min="1" value={form.totalRooms}
              onChange={e => setForm({...form, totalRooms: e.target.value})} className={inp} />
          </div>
        )}

        {/* Availability status — only shown in edit mode */}
        {isEdit && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Availability Status</label>
            <select value={form.availabilityStatus}
              onChange={e => setForm({...form, availabilityStatus: e.target.value})} className={inp}>
              <option value="Available">Available</option>
              <option value="Booked">Booked</option>
              <option value="Occupied">Occupied</option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Description *</label>
        <textarea required rows={3} value={form.description}
          onChange={e => setForm({...form, description: e.target.value})}
          placeholder="Describe your property, facilities, nearby places..."
          className={inp + " resize-none"} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { key: 'street', label: 'Street *', placeholder: '123, Main Road', required: true },
          { key: 'area',   label: 'Area *',   placeholder: 'Hinjewadi',      required: true },
          { key: 'city',   label: 'City *',   placeholder: 'Pune',           required: true },
          { key: 'state',  label: 'State *',  placeholder: 'Maharashtra',    required: true },
          { key: 'pincode',label: 'Pincode *',placeholder: '411057',         required: true },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
            <input required={f.required} value={form[f.key]}
              onChange={e => setForm({...form, [f.key]: e.target.value})}
              placeholder={f.placeholder} className={inp} />
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Monthly Rent (₹) *</label>
          <input required type="number" value={form.monthly}
            onChange={e => setForm({...form, monthly: e.target.value})}
            placeholder="8500" className={inp} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Security Deposit (₹) *</label>
          <input required type="number" value={form.deposit}
            onChange={e => setForm({...form, deposit: e.target.value})}
            placeholder="17000" className={inp} />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Amenities (comma separated)</label>
        <input value={form.amenities} onChange={e => setForm({...form, amenities: e.target.value})}
          placeholder="AC, WiFi, Food, Laundry, CCTV, Parking, Gym" className={inp} />
      </div>

      <div className="flex flex-wrap gap-4">
        {[
          { key: 'veg',       label: '🥗 Veg Only' },
          { key: 'noAlcohol', label: '🚫 No Alcohol' },
          { key: 'noSmoking', label: '🚭 No Smoking' },
          { key: 'nightShift',label: '🌙 Night Shift Friendly' },
        ].map(rule => (
          <label key={rule.key} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form[rule.key]}
              onChange={e => setForm({...form, [rule.key]: e.target.checked})}
              className="w-4 h-4 accent-sky-600" />
            <span className="text-sm text-gray-700">{rule.label}</span>
          </label>
        ))}
      </div>

      {/* Media Upload */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-2">
          Photos & Videos
          <span className="text-gray-400 font-normal ml-1">
            {isEdit ? '(new files will be added to existing)' : '(optional)'}
          </span>
        </label>
        <div className="flex flex-wrap gap-3 mb-3">
          <input ref={photoRef} type="file" accept="image/*" multiple className="hidden"
            onChange={e => handleMediaSelect(e, 'photo')} />
          <input ref={videoRef} type="file" accept="video/*" multiple className="hidden"
            onChange={e => handleMediaSelect(e, 'video')} />
          <input ref={tour360Ref} type="file" accept="video/*" className="hidden"
            onChange={e => setTour360File(e.target.files[0] || null)} />

          <button type="button" onClick={() => photoRef.current.click()}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-sky-300 bg-sky-50 text-sky-700 rounded-xl text-sm font-medium hover:bg-sky-100 transition">
            📷 Add Photos
          </button>
          <button type="button" onClick={() => videoRef.current.click()}
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-purple-300 bg-purple-50 text-purple-700 rounded-xl text-sm font-medium hover:bg-purple-100 transition">
            🎥 Add Videos
          </button>
          <button type="button" onClick={() => tour360Ref.current.click()}
            className={`flex items-center gap-2 px-4 py-2.5 border-2 border-dashed rounded-xl text-sm font-medium transition ${
              tour360File ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}>
            🔄 {tour360File ? `360°: ${tour360File.name.slice(0, 12)}…` : 'Add 360° Tour'}
          </button>
          {tour360File && (
            <button type="button" onClick={() => setTour360File(null)}
              className="text-xs text-red-500 hover:underline self-center">Remove</button>
          )}
        </div>

        {mediaFiles.length > 0 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {mediaFiles.map((item, idx) => (
              <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square">
                {item.kind === 'photo' ? (
                  <img src={item.preview} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-purple-50 text-purple-400 text-2xl">🎥</div>
                )}
                <button type="button" onClick={() => removeMedia(idx)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting}
          className="px-6 py-2.5 bg-sky-600 text-white rounded-xl font-semibold text-sm hover:bg-sky-700 transition disabled:opacity-60">
          {submitting ? (isEdit ? 'Saving...' : 'Submitting...') : (isEdit ? '💾 Save Changes' : 'Submit for Verification')}
        </button>
        <button type="button" onClick={onCancel}
          className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition">
          Cancel
        </button>
      </div>
    </form>
  );
};

// ── Owner Profile Editor ──
const OwnerProfileEditor = ({ user }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    name:  user?.name  || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });

  const inp = "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500";

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await updateProfile({ name: form.name, phone: form.phone });
      setMsg('✅ Profile updated successfully!');
      setEditing(false);
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-gray-900 text-lg">👤 Owner Profile</h3>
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
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Full Name',    value: user?.name },
            { label: 'Email',        value: user?.email },
            { label: 'Phone',        value: user?.phone || '—' },
            { label: 'Role',         value: 'Property Owner' },
            { label: 'Total Listings', value: `${user?.savedProperties?.length || 0} properties` },
            { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '—' },
          ].map(item => (
            <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className="font-medium text-gray-900 text-sm">{item.value}</p>
            </div>
          ))}
        </div>
      ) : (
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Email (cannot be changed)</label>
              <input value={form.email} disabled
                className={inp + " bg-gray-50 text-gray-400 cursor-not-allowed"} />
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

// ── Blank form state ──
const blankForm = {
  name: '', type: 'PG', gender: 'Boys', description: '',
  street: '', area: '', city: '', state: '', pincode: '',
  monthly: '', deposit: '', amenities: '',
  veg: false, noAlcohol: false, noSmoking: false, nightShift: false,
  totalRooms: 1, bhk: '', availabilityStatus: 'Available'
};

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');

  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState(blankForm);
  const [addMedia, setAddMedia] = useState([]);
  const [addTour360, setAddTour360] = useState(null);
  const [addSubmitting, setAddSubmitting] = useState(false);

  // Edit form state
  const [editingId, setEditingId] = useState(null);   // property _id being edited
  const [editForm, setEditForm] = useState(blankForm);
  const [editMedia, setEditMedia] = useState([]);
  const [editTour360, setEditTour360] = useState(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const [msg, setMsg] = useState('');

  useEffect(() => {
    Promise.all([
      getOwnerProperties().then(r => setProperties(r.data.properties || [])),
      getOwnerBookings().then(r => setBookings(r.data.bookings || []))
    ]).finally(() => setLoading(false));
  }, []);

  // ── Open edit form pre-filled with property data ──
  const handleEditOpen = (p) => {
    setEditingId(p._id);
    setEditForm({
      name: p.name || '',
      type: p.type || 'PG',
      gender: p.gender || 'Boys',
      description: p.description || '',
      street: p.address?.street || '',
      area: p.address?.area || '',
      city: p.address?.city || '',
      state: p.address?.state || '',
      pincode: p.address?.pincode || '',
      monthly: p.pricing?.monthly || '',
      deposit: p.pricing?.deposit || '',
      amenities: (p.amenities || []).join(', '),
      veg: p.rules?.veg || false,
      noAlcohol: p.rules?.noAlcohol || false,
      noSmoking: p.rules?.noSmoking || false,
      nightShift: p.rules?.nightShiftFriendly || false,
      totalRooms: p.availability?.totalRooms || 1,
      bhk: p.bhk || '',
      availabilityStatus: p.availability?.status || 'Available',
    });
    setEditMedia([]);
    setEditTour360(null);
    setShowAddForm(false); // close add form if open
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditClose = () => {
    setEditingId(null);
    setEditForm(blankForm);
    setEditMedia([]);
    setEditTour360(null);
  };

  // ── Build FormData (shared by add + edit) ──
  const buildFormData = (form, mediaFiles, tour360File) => {
    const fd = new FormData();
    const finalName = form.type === 'Flat' && form.bhk ? `${form.bhk} ${form.name}` : form.name;
    fd.append('name', finalName);
    fd.append('type', form.type);
    fd.append('gender', form.gender);
    fd.append('description', form.description);
    fd.append('address', JSON.stringify({
      street: form.street, area: form.area, city: form.city,
      state: form.state, pincode: form.pincode
    }));
    fd.append('pricing', JSON.stringify({
      monthly: +form.monthly, deposit: +form.deposit, allInclusive: true
    }));
    fd.append('amenities', JSON.stringify(
      form.amenities.split(',').map(a => a.trim()).filter(Boolean)
    ));
    fd.append('rules', JSON.stringify({
      veg: form.veg, noAlcohol: form.noAlcohol,
      noSmoking: form.noSmoking, nightShiftFriendly: form.nightShift
    }));
    fd.append('availability', JSON.stringify({
      status: form.availabilityStatus || 'Available',
      totalRooms: +form.totalRooms,
      availableRooms: +form.totalRooms
    }));
    if (form.type === 'Flat' && form.bhk) fd.append('bhk', form.bhk);
    mediaFiles.forEach(item => fd.append('files', item.file));
    if (tour360File) fd.append('tour360', tour360File);
    return fd;
  };

  // ── Submit Add ──
  const handleAdd = async (e) => {
    e.preventDefault();
    setAddSubmitting(true);
    setMsg('');
    try {
      const fd = buildFormData(addForm, addMedia, addTour360);
      const res = await createProperty(fd);
      setProperties(prev => [res.data.property, ...prev]);
      setShowAddForm(false);
      setAddForm(blankForm);
      setAddMedia([]);
      setAddTour360(null);
      setMsg('✅ Property submitted for admin verification!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to add property'));
    } finally {
      setAddSubmitting(false);
    }
  };

  // ── Submit Edit ──
  const handleEdit = async (e) => {
    e.preventDefault();
    setEditSubmitting(true);
    setMsg('');
    try {
      const fd = buildFormData(editForm, editMedia, editTour360);
      const res = await updateProperty(editingId, fd);
      setProperties(prev => prev.map(p => p._id === editingId ? res.data.property : p));
      handleEditClose();
      setMsg('✅ Property updated successfully!');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.message || 'Failed to update property'));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property? This cannot be undone.')) return;
    try {
      await deleteProperty(id);
      setProperties(prev => prev.filter(p => p._id !== id));
      if (editingId === id) handleEditClose();
      setMsg('✅ Property deleted.');
    } catch {
      setMsg('❌ Failed to delete property.');
    }
  };

  const statusColors = {
    Pending:  'bg-yellow-100 text-yellow-700',
    Verified: 'bg-emerald-100 text-emerald-700',
    Rejected: 'bg-red-100 text-red-700',
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-sky-700 to-sky-500 text-white py-10 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold">Owner Dashboard</h1>
              <p className="text-sky-100 text-sm">{user?.name} · {properties.length} listings</p>
            </div>
          </div>
          <button
            onClick={() => { setShowAddForm(v => !v); handleEditClose(); }}
            className="px-5 py-2.5 bg-white text-sky-700 rounded-xl font-semibold text-sm hover:bg-sky-50 transition shadow"
          >
            {showAddForm ? '✕ Cancel' : '+ Add Property'}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {msg && (
          <div className={`mb-4 p-4 rounded-xl text-sm font-medium ${msg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {msg}
          </div>
        )}

        {/* ── ADD FORM ── */}
        {showAddForm && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 border border-sky-100">
            <h3 className="font-bold text-lg text-gray-900 mb-5">➕ Add New Property</h3>
            <PropertyForm
              form={addForm} setForm={setAddForm}
              mediaFiles={addMedia} setMediaFiles={setAddMedia}
              tour360File={addTour360} setTour360File={setAddTour360}
              onSubmit={handleAdd} submitting={addSubmitting}
              onCancel={() => setShowAddForm(false)}
              isEdit={false}
            />
          </div>
        )}

        {/* ── EDIT FORM ── */}
        {editingId && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 border-2 border-sky-400">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg text-gray-900">✏️ Edit Property</h3>
              <button onClick={handleEditClose}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold px-2">✕</button>
            </div>
            <PropertyForm
              form={editForm} setForm={setEditForm}
              mediaFiles={editMedia} setMediaFiles={setEditMedia}
              tour360File={editTour360} setTour360File={setEditTour360}
              onSubmit={handleEdit} submitting={editSubmitting}
              onCancel={handleEditClose}
              isEdit={true}
            />
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-white p-1.5 rounded-2xl shadow-sm w-fit">
          {['listings', 'bookings', 'profile'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition ${activeTab === tab ? 'bg-sky-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              {tab === 'listings' ? `🏠 My Listings (${properties.length})` : tab === 'bookings' ? `📋 Bookings (${bookings.length})` : '👤 Profile'}
            </button>
          ))}
        </div>

        {/* ── LISTINGS TAB ── */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            {properties.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-5xl mb-4">🏠</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No listings yet</h3>
                <p className="text-gray-500 text-sm">Click "+ Add Property" to list your first property</p>
              </div>
            ) : properties.map(p => (
              <div key={p._id}
                className={`bg-white rounded-2xl p-5 shadow-sm border transition ${editingId === p._id ? 'border-sky-400 bg-sky-50/30' : 'border-gray-100'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{p.name}</h3>
                      <span className="px-2 py-0.5 bg-sky-100 text-sky-700 rounded-full text-xs font-medium">{p.type}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[p.verificationStatus] || 'bg-gray-100 text-gray-600'}`}>
                        {p.verificationStatus}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{p.address?.area}, {p.address?.city}</p>
                    <p className="text-sm font-semibold text-emerald-600 mt-1">
                      ₹{p.pricing?.monthly?.toLocaleString('en-IN')}/month
                    </p>
                    {p.amenities?.length > 0 && (
                      <p className="text-xs text-gray-400 mt-1">{p.amenities.slice(0, 4).join(' · ')}{p.amenities.length > 4 ? ` +${p.amenities.length - 4}` : ''}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      p.availability?.status === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                      p.availability?.status === 'Booked'    ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {p.availability?.status || 'Available'}
                    </span>

                    {/* Edit button */}
                    <button
                      onClick={() => editingId === p._id ? handleEditClose() : handleEditOpen(p)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        editingId === p._id
                          ? 'bg-sky-100 text-sky-700 hover:bg-sky-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-sky-50 hover:text-sky-700'
                      }`}
                      title="Edit property"
                    >
                      ✏️ {editingId === p._id ? 'Editing' : 'Edit'}
                    </button>

                    {/* Delete button */}
                    <button onClick={() => handleDelete(p._id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete property">
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── BOOKINGS TAB ── */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="text-5xl mb-4">📋</div>
                <h3 className="text-lg font-semibold text-gray-800">No bookings yet</h3>
              </div>
            ) : bookings.map(b => (
              <div key={b._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{b.property?.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">Tenant: {b.tenant?.name} · {b.tenant?.phone}</p>
                    <p className="text-sm text-gray-500">Move-in: {new Date(b.moveInDate).toLocaleDateString('en-IN')}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[b.status] || 'bg-gray-100 text-gray-600'}`}>
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <OwnerProfileEditor user={user} />
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;
