// pages/AdminDashboard.jsx - Enterprise Admin Panel
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getAdminStats, getPendingProperties, updatePropertyStatus,
  getAllAdminProperties, deletePropertyAdmin,
  getAllUsers, deleteAdminUser, changeUserRole,
  getAllAdminBookings, getAllAdminReviews, deleteAdminReview,
  exportAdminData
} from '../utils/api';

const downloadCSV = async (type, setDownloading) => {
  setDownloading(type);
  try {
    const res = await exportAdminData(type);
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `aashray_${type}_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  } catch { alert('Download failed.'); } finally { setDownloading(null); }
};

const Badge = ({ color, children }) => {
  const colors = { green:'bg-emerald-100 text-emerald-700', red:'bg-red-100 text-red-700', yellow:'bg-amber-100 text-amber-700', blue:'bg-sky-100 text-sky-700', purple:'bg-purple-100 text-purple-700', gray:'bg-gray-100 text-gray-600' };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[color]||colors.gray}`}>{children}</span>;
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [pending, setPending] = useState([]);
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [msg, setMsg] = useState('');
  const [downloading, setDownloading] = useState(null);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [propPage, setPropPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [bookPage, setBookPage] = useState(1);
  const [revPage, setRevPage] = useState(1);
  const [propTotal, setPropTotal] = useState(0);
  const [userTotal, setUserTotal] = useState(0);
  const [bookTotal, setBookTotal] = useState(0);
  const [revTotal, setRevTotal] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

  useEffect(() => {
    Promise.all([
      getAdminStats().then(r => { setStats(r.data.stats||{}); setPending(r.data.recentProperties||[]); }),
      getPendingProperties().then(r => setPending(r.data.properties||[]))
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === 'properties') {
      getAllAdminProperties({ status: filterStatus, page: propPage, limit: 15 })
        .then(r => { setProperties(r.data.properties||[]); setPropTotal(r.data.total||0); });
    }
  }, [activeTab, filterStatus, propPage]);

  useEffect(() => {
    if (activeTab === 'users') {
      getAllUsers({ role: filterRole, search, page: userPage, limit: 15 })
        .then(r => { setUsers(r.data.users||[]); setUserTotal(r.data.total||0); });
    }
  }, [activeTab, filterRole, search, userPage]);

  useEffect(() => {
    if (activeTab === 'bookings') {
      getAllAdminBookings({ status: filterStatus, page: bookPage, limit: 15 })
        .then(r => { setBookings(r.data.bookings||[]); setBookTotal(r.data.total||0); });
    }
  }, [activeTab, filterStatus, bookPage]);

  useEffect(() => {
    if (activeTab === 'reviews') {
      getAllAdminReviews({ page: revPage, limit: 15 })
        .then(r => { setReviews(r.data.reviews||[]); setRevTotal(r.data.total||0); });
    }
  }, [activeTab, revPage]);

  const handleVerify = async (id, status) => {
    try {
      await updatePropertyStatus(id, { verificationStatus: status });
      setPending(prev => prev.filter(p => p._id !== id));
      showMsg(`✅ Property ${status}`);
      getAdminStats().then(r => setStats(r.data.stats||{}));
    } catch { showMsg('❌ Action failed'); }
  };

  const handleDeleteProperty = async (id) => {
    try {
      await deletePropertyAdmin(id);
      setProperties(prev => prev.filter(p => p._id !== id));
      showMsg('✅ Property deleted');
    } catch { showMsg('❌ Delete failed'); }
    setConfirmDelete(null);
  };

  const handleDeleteUser = async (id) => {
    try {
      await deleteAdminUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      showMsg('✅ User deleted');
    } catch (e) { showMsg('❌ ' + (e.response?.data?.message || 'Delete failed')); }
    setConfirmDelete(null);
  };

  const handleRoleChange = async (id, role) => {
    try {
      await changeUserRole(id, role);
      setUsers(prev => prev.map(u => u._id === id ? {...u, role} : u));
      showMsg(`✅ Role changed to ${role}`);
    } catch { showMsg('❌ Role change failed'); }
  };

  const handleDeleteReview = async (id) => {
    try {
      await deleteAdminReview(id);
      setReviews(prev => prev.filter(r => r._id !== id));
      showMsg('✅ Review deleted');
    } catch { showMsg('❌ Delete failed'); }
    setConfirmDelete(null);
  };

  const statCards = [
    { label: 'Total Properties', value: stats.totalProperties||0, icon: '🏠', color: 'bg-sky-50 text-sky-700' },
    { label: 'Pending Approval', value: stats.pendingApprovals||0, icon: '⏳', color: 'bg-amber-50 text-amber-700' },
    { label: 'Verified', value: stats.verifiedProperties||0, icon: '✅', color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Users', value: stats.totalUsers||0, icon: '👥', color: 'bg-purple-50 text-purple-700' },
    { label: 'Owners', value: stats.totalOwners||0, icon: '🔑', color: 'bg-pink-50 text-pink-700' },
    { label: 'Bookings', value: stats.totalBookings||0, icon: '📋', color: 'bg-indigo-50 text-indigo-700' },
    { label: 'Revenue (₹)', value: (stats.totalRevenue||0).toLocaleString('en-IN'), icon: '💰', color: 'bg-green-50 text-green-700' },
    { label: 'Reviews', value: stats.totalReviews||0, icon: '⭐', color: 'bg-orange-50 text-orange-700' },
  ];

  const exportOptions = [
    { type:'all', label:'Platform Report', icon:'📊', iconBg:'bg-gray-700', color:'border-gray-200 bg-gray-50', detail:'Stats, cities, revenue' },
    { type:'properties', label:'All Properties', icon:'🏠', iconBg:'bg-sky-600', color:'border-sky-200 bg-sky-50', detail:'Name, type, city, rent, owner' },
    { type:'pending', label:'Pending Properties', icon:'⏳', iconBg:'bg-amber-500', color:'border-amber-200 bg-amber-50', detail:'Awaiting verification' },
    { type:'owners', label:'Owners List', icon:'🔑', iconBg:'bg-pink-600', color:'border-pink-200 bg-pink-50', detail:'Name, email, listings count' },
    { type:'users', label:'Users List', icon:'👥', iconBg:'bg-purple-600', color:'border-purple-200 bg-purple-50', detail:'Name, email, preferences' },
    { type:'bookings', label:'All Bookings', icon:'📋', iconBg:'bg-indigo-600', color:'border-indigo-200 bg-indigo-50', detail:'Property, tenant, payment' },
  ];

  const tabs = [
    { id:'overview', label:'📊 Overview' },
    { id:'pending', label:`⏳ Pending (${pending.length})` },
    { id:'properties', label:'🏠 Properties' },
    { id:'users', label:'👥 Users' },
    { id:'bookings', label:'📋 Bookings' },
    { id:'reviews', label:'⭐ Reviews' },
    { id:'export', label:'⬇️ Export' },
  ];

  const Pagination = ({ page, setPage, total, limit=15 }) => {
    const pages = Math.ceil(total/limit);
    if (pages <= 1) return null;
    return (
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">Showing {((page-1)*limit)+1}–{Math.min(page*limit,total)} of {total}</p>
        <div className="flex gap-2">
          <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium disabled:opacity-40 hover:border-sky-300">← Prev</button>
          <span className="px-3 py-1.5 bg-sky-600 text-white rounded-lg text-xs font-bold">{page}/{pages}</span>
          <button onClick={() => setPage(p=>Math.min(pages,p+1))} disabled={page===pages} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium disabled:opacity-40 hover:border-sky-300">Next →</button>
        </div>
      </div>
    );
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sky-600"></div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 text-white py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-2xl">⚙️</div>
            <div>
              <h1 className="text-xl font-bold">Admin Dashboard</h1>
              <p className="text-gray-300 text-xs">{user?.name} · Super Admin · {new Date().toLocaleDateString('en-IN')}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Platform Health</p>
            <p className="text-emerald-400 font-bold text-sm">● All Systems Operational</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {msg && <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${msg.startsWith('✅')?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-700'}`}>{msg}</div>}

        {/* Confirm Delete Modal */}
        {confirmDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full mx-4">
              <div className="text-4xl text-center mb-3">⚠️</div>
              <h3 className="font-bold text-gray-900 text-center mb-2">Confirm Delete</h3>
              <p className="text-sm text-gray-500 text-center mb-5">{confirmDelete.message}</p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-200">Cancel</button>
                <button onClick={confirmDelete.action} className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700">Delete</button>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
          {statCards.map(card => (
            <div key={card.label} className={`${card.color} rounded-2xl p-3 text-center`}>
              <div className="text-xl mb-0.5">{card.icon}</div>
              <div className="text-lg font-bold leading-tight">{card.value}</div>
              <div className="text-xs font-medium opacity-70 leading-tight mt-0.5">{card.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 mb-5 bg-white p-1.5 rounded-2xl shadow-sm">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => { setActiveTab(tab.id); setFilterStatus(''); setFilterRole(''); setSearch(''); }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${activeTab===tab.id?'bg-gray-900 text-white':'text-gray-600 hover:bg-gray-50'}`}>
              {tab.label}
            </button>
          ))}
        </div>
        {/* OVERVIEW */}
        {activeTab==='overview' && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm"><p className="text-sm text-sky-600 font-medium">Verification Rate</p><p className="text-3xl font-bold text-sky-700 mt-1">{stats.totalProperties>0?Math.round(stats.verifiedProperties/stats.totalProperties*100):0}%</p><p className="text-xs text-gray-400 mt-1">{stats.verifiedProperties} of {stats.totalProperties} verified</p></div>
              <div className="bg-white rounded-2xl p-5 shadow-sm"><p className="text-sm text-emerald-600 font-medium">Total Revenue</p><p className="text-3xl font-bold text-emerald-700 mt-1">₹{(stats.totalRevenue||0).toLocaleString('en-IN')}</p><p className="text-xs text-gray-400 mt-1">From {stats.paidBookings||0} paid bookings</p></div>
              <div className="bg-white rounded-2xl p-5 shadow-sm"><p className="text-sm text-amber-600 font-medium">Pending Actions</p><p className="text-3xl font-bold text-amber-700 mt-1">{stats.pendingApprovals||0}</p><p className="text-xs text-gray-400 mt-1">Properties awaiting review</p></div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Recent Pending Properties</h3>
              {pending.slice(0,5).map(p => (
                <div key={p._id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                  <div><p className="font-medium text-sm text-gray-900">{p.name}</p><p className="text-xs text-gray-400">{p.address?.city} · {p.type} · Owner: {p.owner?.name}</p></div>
                  <div className="flex gap-2">
                    <button onClick={() => handleVerify(p._id,'Verified')} className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700">✓ Verify</button>
                    <button onClick={() => handleVerify(p._id,'Rejected')} className="px-3 py-1 bg-red-100 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-200">✗ Reject</button>
                  </div>
                </div>
              ))}
              {pending.length===0 && <p className="text-sm text-gray-400 text-center py-4">✅ No pending properties</p>}
            </div>
          </div>
        )}

        {/* PENDING */}
        {activeTab==='pending' && (
          <div className="space-y-3">
            {pending.length===0 ? <div className="bg-white rounded-2xl p-12 text-center shadow-sm"><div className="text-5xl mb-3">✅</div><h3 className="font-semibold text-gray-800">All caught up!</h3></div>
            : pending.map(p => (
              <div key={p._id} className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{p.name}</h3>
                      <Badge color="blue">{p.type}</Badge><Badge color="gray">{p.gender}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{p.address?.street}, {p.address?.area}, {p.address?.city}</p>
                    <p className="text-sm font-semibold text-emerald-600 mt-1">₹{p.pricing?.monthly?.toLocaleString('en-IN')}/month</p>
                    <p className="text-xs text-gray-400 mt-1">Owner: {p.owner?.name} · {p.owner?.email} · {p.owner?.phone}</p>
                    <p className="text-xs text-gray-400">Submitted: {new Date(p.createdAt).toLocaleDateString('en-IN')}</p>
                    {p.description && <p className="text-sm text-gray-600 mt-2 line-clamp-2">{p.description}</p>}
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button onClick={() => handleVerify(p._id,'Verified')} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700">✓ Verify</button>
                    <button onClick={() => handleVerify(p._id,'Rejected')} className="px-4 py-2 bg-red-100 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-200">✗ Reject</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ALL PROPERTIES */}
        {activeTab==='properties' && (
          <div>
            <div className="flex flex-wrap gap-3 mb-4">
              <select value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setPropPage(1);}} className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
              <span className="text-sm text-gray-500 self-center">{propTotal} properties</span>
            </div>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>{['Name','Type','City','Rent','Owner','Status','Active','Actions'].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {properties.map(p => (
                      <tr key={p._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3"><p className="font-medium text-gray-900 text-xs">{p.name}</p><p className="text-xs text-gray-400">{p.gender}</p></td>
                        <td className="px-4 py-3"><Badge color="blue">{p.type}</Badge></td>
                        <td className="px-4 py-3 text-xs text-gray-600">{p.address?.city}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-emerald-600">₹{p.pricing?.monthly?.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{p.owner?.name}</td>
                        <td className="px-4 py-3"><Badge color={p.verificationStatus==='Verified'?'green':p.verificationStatus==='Rejected'?'red':'yellow'}>{p.verificationStatus}</Badge></td>
                        <td className="px-4 py-3"><Badge color={p.isActive?'green':'gray'}>{p.isActive?'Yes':'No'}</Badge></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {p.verificationStatus==='Pending' && <button onClick={()=>handleVerify(p._id,'Verified')} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs font-semibold hover:bg-emerald-200">✓</button>}
                            {p.verificationStatus==='Pending' && <button onClick={()=>handleVerify(p._id,'Rejected')} className="px-2 py-1 bg-red-100 text-red-600 rounded text-xs font-semibold hover:bg-red-200">✗</button>}
                            <button onClick={()=>setConfirmDelete({message:`Delete "${p.name}"? This cannot be undone.`,action:()=>handleDeleteProperty(p._id)})} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs hover:bg-red-100 hover:text-red-600">🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 pb-4"><Pagination page={propPage} setPage={setPropPage} total={propTotal} /></div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab==='users' && (
          <div>
            <div className="flex flex-wrap gap-3 mb-4">
              <input value={search} onChange={e=>{setSearch(e.target.value);setUserPage(1);}} placeholder="Search name, email, phone..." className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 w-64" />
              <select value={filterRole} onChange={e=>{setFilterRole(e.target.value);setUserPage(1);}} className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                <option value="">All Roles</option>
                <option value="user">Users</option>
                <option value="owner">Owners</option>
                <option value="admin">Admins</option>
              </select>
              <span className="text-sm text-gray-500 self-center">{userTotal} users</span>
            </div>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>{['Name','Email','Phone','Role','Joined','Actions'].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map(u => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900 text-sm">{u.name}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{u.email}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{u.phone||'—'}</td>
                        <td className="px-4 py-3">
                          <select value={u.role} onChange={e=>handleRoleChange(u._id,e.target.value)} disabled={u.role==='admin'} className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sky-500 disabled:opacity-50">
                            <option value="user">User</option>
                            <option value="owner">Owner</option>
                            {u.role==='admin' && <option value="admin">Admin</option>}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="px-4 py-3">
                          {u.role!=='admin' && <button onClick={()=>setConfirmDelete({message:`Delete user "${u.name}"?`,action:()=>handleDeleteUser(u._id)})} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs hover:bg-red-100 hover:text-red-600">🗑️ Delete</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 pb-4"><Pagination page={userPage} setPage={setUserPage} total={userTotal} /></div>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {activeTab==='bookings' && (
          <div>
            <div className="flex flex-wrap gap-3 mb-4">
              <select value={filterStatus} onChange={e=>{setFilterStatus(e.target.value);setBookPage(1);}} className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <span className="text-sm text-gray-500 self-center">{bookTotal} bookings</span>
            </div>
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>{['Property','Tenant','Owner','Move-in','Amount','Payment','Status','Type'].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {bookings.map(b => (
                      <tr key={b._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3"><p className="font-medium text-xs text-gray-900">{b.property?.name}</p><p className="text-xs text-gray-400">{b.property?.address?.city}</p></td>
                        <td className="px-4 py-3 text-xs text-gray-600">{b.tenant?.name}<br/><span className="text-gray-400">{b.tenant?.phone}</span></td>
                        <td className="px-4 py-3 text-xs text-gray-600">{b.owner?.name}</td>
                        <td className="px-4 py-3 text-xs text-gray-600">{b.moveInDate?new Date(b.moveInDate).toLocaleDateString('en-IN'):'—'}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-emerald-600">₹{b.payment?.advanceAmount?.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3"><Badge color={b.payment?.status==='Paid'?'green':b.payment?.status==='Refunded'?'yellow':'gray'}>{b.payment?.status}</Badge></td>
                        <td className="px-4 py-3"><Badge color={b.status==='Confirmed'?'green':b.status==='Cancelled'?'red':b.status==='Active'?'blue':'gray'}>{b.status}</Badge></td>
                        <td className="px-4 py-3"><Badge color={b.bookingType==='Trial'?'purple':'blue'}>{b.bookingType}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 pb-4"><Pagination page={bookPage} setPage={setBookPage} total={bookTotal} /></div>
            </div>
          </div>
        )}

        {/* REVIEWS */}
        {activeTab==='reviews' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-500">{revTotal} reviews</span>
            </div>
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r._id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-semibold text-sm text-gray-900">{r.reviewer?.name}</p>
                        <Badge color={r.isVerified?'green':'gray'}>{r.isVerified?'Verified Stay':'Unverified'}</Badge>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">Property: {r.property?.name} · {r.property?.address?.city}</p>
                      <div className="flex gap-3 text-xs text-gray-500 mb-2">
                        <span>Vibe: {r.ratings?.vibe}/5</span>
                        <span>Clean: {r.ratings?.cleanliness}/5</span>
                        <span>Owner: {r.ratings?.ownerBehaviour}/5</span>
                        <span>Location: {r.ratings?.location}/5</span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">{r.comment}</p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                    <button onClick={()=>setConfirmDelete({message:`Delete this review by "${r.reviewer?.name}"?`,action:()=>handleDeleteReview(r._id)})} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs hover:bg-red-100 hover:text-red-600 flex-shrink-0">🗑️ Delete</button>
                  </div>
                </div>
              ))}
              {reviews.length===0 && <div className="bg-white rounded-2xl p-12 text-center shadow-sm"><p className="text-gray-400">No reviews found</p></div>}
              <Pagination page={revPage} setPage={setRevPage} total={revTotal} />
            </div>
          </div>
        )}

        {/* EXPORT */}
        {activeTab==='export' && (
          <div>
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-5 border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white">⬇️</div>
                <div><h3 className="font-bold text-gray-900">Export Platform Data</h3><p className="text-xs text-gray-500">Download as CSV — opens in Excel or Google Sheets</p></div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {exportOptions.map(opt => (
                <div key={opt.type} className={`bg-white rounded-2xl p-5 border-2 shadow-sm transition ${opt.color}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 ${opt.iconBg} rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0`}>{opt.icon}</div>
                    <div><p className="font-bold text-gray-900 text-sm">{opt.label}</p><p className="text-xs text-gray-500">{opt.detail}</p></div>
                  </div>
                  <button onClick={()=>downloadCSV(opt.type,setDownloading)} disabled={downloading===opt.type}
                    className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-700 transition disabled:opacity-60 flex items-center justify-center gap-2">
                    {downloading===opt.type ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Preparing...</> : <>⬇️ Download CSV</>}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;