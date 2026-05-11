// controllers/adminController.js - Full enterprise admin panel
const Property = require('../models/Property');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

// ── GET /api/admin/stats ──────────────────────────────────────────
exports.getAdminStats = async (req, res) => {
  try {
    const [totalProperties, pendingApprovals, verifiedProperties, rejectedProperties,
      totalUsers, totalOwners, totalBookings, paidBookings, refundedBookings, totalReviews] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ verificationStatus: 'Pending' }),
      Property.countDocuments({ verificationStatus: 'Verified' }),
      Property.countDocuments({ verificationStatus: 'Rejected' }),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'owner' }),
      Booking.countDocuments(),
      Booking.countDocuments({ 'payment.status': 'Paid' }),
      Booking.countDocuments({ 'payment.status': 'Refunded' }),
      Review.countDocuments()
    ]);

    const revenueResult = await Booking.aggregate([
      { $match: { 'payment.status': 'Paid' } },
      { $group: { _id: null, total: { $sum: '$payment.advanceAmount' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const cities = await Property.distinct('address.city', { isActive: true });

    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 }).limit(5)
      .populate('tenant', 'name email')
      .populate('property', 'name address');

    const recentProperties = await Property.find({ verificationStatus: 'Pending' })
      .sort({ createdAt: -1 }).limit(5)
      .populate('owner', 'name email');

    // Monthly bookings for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    const monthlyBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalProperties, pendingApprovals, verifiedProperties, rejectedProperties,
        totalUsers, totalOwners, totalBookings, paidBookings, refundedBookings,
        totalReviews, totalRevenue, totalCities: cities.length
      },
      recentBookings,
      recentProperties,
      monthlyBookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/properties/pending ────────────────────────────
exports.getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.find({ verificationStatus: 'Pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/properties ─────────────────────────────────────
exports.getAllProperties = async (req, res) => {
  try {
    const { status, city, type, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.verificationStatus = status;
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (type) query.type = type;

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((+page - 1) * +limit)
      .limit(+limit);

    res.json({ success: true, properties, total, pages: Math.ceil(total / +limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PUT /api/admin/properties/:id/status ─────────────────────────
exports.updatePropertyStatus = async (req, res) => {
  try {
    const { verificationStatus, isActive } = req.body;
    const update = { verificationStatus };
    if (verificationStatus === 'Verified') update.isActive = true;
    if (verificationStatus === 'Rejected') update.isActive = false;
    if (isActive !== undefined) update.isActive = isActive;

    const property = await Property.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('owner', 'name email');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, property, message: `Property ${verificationStatus}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/admin/properties/:id ─────────────────────────────
exports.deletePropertyAdmin = async (req, res) => {
  try {
    await Property.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Property deleted by admin' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/users ──────────────────────────────────────────
exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { phone: new RegExp(search, 'i') }
    ];

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((+page - 1) * +limit)
      .limit(+limit);

    res.json({ success: true, users, total, pages: Math.ceil(total / +limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/admin/users/:id ───────────────────────────────────
exports.deleteUser = async (req, res) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ success: false, message: 'User not found' });
    if (u.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PUT /api/admin/users/:id/role ─────────────────────────────────
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'owner'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.json({ success: true, user, message: `Role changed to ${role}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/bookings ───────────────────────────────────────
exports.getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('property', 'name type address pricing')
      .populate('tenant', 'name email phone')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip((+page - 1) * +limit)
      .limit(+limit);
    res.json({ success: true, bookings, total, pages: Math.ceil(total / +limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/reviews ────────────────────────────────────────
exports.getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total = await Review.countDocuments();
    const reviews = await Review.find()
      .populate('property', 'name address')
      .populate('reviewer', 'name email')
      .sort({ createdAt: -1 })
      .skip((+page - 1) * +limit)
      .limit(+limit);
    res.json({ success: true, reviews, total, pages: Math.ceil(total / +limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/admin/reviews/:id ────────────────────────────────
exports.deleteReview = async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/admin/export/:type ───────────────────────────────────
exports.exportData = async (req, res) => {
  try {
    const { type } = req.params;
    let csvContent = '', filename = '';

    if (type === 'properties') {
      const properties = await Property.find().populate('owner', 'name email phone').sort({ createdAt: -1 });
      filename = 'aashray_properties.csv';
      const headers = ['ID','Name','Type','Gender','City','Area','State','Pincode','Monthly Rent','Deposit','Amenities','Verification Status','Is Active','Owner Name','Owner Email','Owner Phone','Total Rooms','Available Rooms','Overall Rating','Review Count','Created At'];
      const rows = properties.map(p => [p._id,p.name,p.type,p.gender,p.address?.city,p.address?.area,p.address?.state,p.address?.pincode,p.pricing?.monthly,p.pricing?.deposit,(p.amenities||[]).join('; '),p.verificationStatus,p.isActive,p.owner?.name,p.owner?.email,p.owner?.phone,p.availability?.totalRooms,p.availability?.availableRooms,p.ratings?.overall,p.ratings?.count,new Date(p.createdAt).toLocaleDateString('en-IN')]);
      csvContent = [headers,...rows].map(r=>r.map(v=>`"${v??''}"`).join(',')).join('\n');
    } else if (type === 'pending') {
      const properties = await Property.find({ verificationStatus: 'Pending' }).populate('owner', 'name email phone').sort({ createdAt: -1 });
      filename = 'aashray_pending_properties.csv';
      const headers = ['ID','Name','Type','Gender','City','Area','Monthly Rent','Deposit','Owner Name','Owner Email','Owner Phone','Submitted On'];
      const rows = properties.map(p => [p._id,p.name,p.type,p.gender,p.address?.city,p.address?.area,p.pricing?.monthly,p.pricing?.deposit,p.owner?.name,p.owner?.email,p.owner?.phone,new Date(p.createdAt).toLocaleDateString('en-IN')]);
      csvContent = [headers,...rows].map(r=>r.map(v=>`"${v??''}"`).join(',')).join('\n');
    } else if (type === 'owners') {
      const owners = await User.find({ role: 'owner' }).select('-password').sort({ createdAt: -1 });
      const propCounts = await Property.aggregate([{ $group: { _id: '$owner', count: { $sum: 1 } } }]);
      const countMap = {}; propCounts.forEach(p => { countMap[p._id.toString()] = p.count; });
      filename = 'aashray_owners.csv';
      const headers = ['ID','Name','Email','Phone','Total Listings','Joined On'];
      const rows = owners.map(u => [u._id,u.name,u.email,u.phone||'',countMap[u._id.toString()]||0,new Date(u.createdAt).toLocaleDateString('en-IN')]);
      csvContent = [headers,...rows].map(r=>r.map(v=>`"${v??''}"`).join(',')).join('\n');
    } else if (type === 'users') {
      const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
      filename = 'aashray_users.csv';
      const headers = ['ID','Name','Email','Phone','Preferred City','Budget','Tenant Type','Diet Type','Joined On'];
      const rows = users.map(u => [u._id,u.name,u.email,u.phone||'',u.preferences?.preferredCity||'',u.preferences?.budget||'',u.preferences?.tenantType||'',u.preferences?.dietType||'',new Date(u.createdAt).toLocaleDateString('en-IN')]);
      csvContent = [headers,...rows].map(r=>r.map(v=>`"${v??''}"`).join(',')).join('\n');
    } else if (type === 'bookings') {
      const bookings = await Booking.find().populate('property','name type address').populate('tenant','name email phone').populate('owner','name email').sort({ createdAt: -1 });
      filename = 'aashray_bookings.csv';
      const headers = ['Booking ID','Property Name','Property Type','City','Tenant Name','Tenant Email','Tenant Phone','Owner Name','Owner Email','Move-in Date','Duration (months)','Booking Type','Advance Amount','Total Rent','Payment Status','Booking Status','Created On'];
      const rows = bookings.map(b => [b._id,b.property?.name,b.property?.type,b.property?.address?.city,b.tenant?.name,b.tenant?.email,b.tenant?.phone||'',b.owner?.name,b.owner?.email,b.moveInDate?new Date(b.moveInDate).toLocaleDateString('en-IN'):'',b.duration,b.bookingType,b.payment?.advanceAmount,b.payment?.totalRent,b.payment?.status,b.status,new Date(b.createdAt).toLocaleDateString('en-IN')]);
      csvContent = [headers,...rows].map(r=>r.map(v=>`"${v??''}"`).join(',')).join('\n');
    } else if (type === 'all') {
      const [tp,vp,pp,tu,to,tb,pb] = await Promise.all([Property.countDocuments(),Property.countDocuments({verificationStatus:'Verified'}),Property.countDocuments({verificationStatus:'Pending'}),User.countDocuments({role:'user'}),User.countDocuments({role:'owner'}),Booking.countDocuments(),Booking.countDocuments({'payment.status':'Paid'})]);
      const cities = await Property.distinct('address.city',{isActive:true});
      const rev = await Booking.aggregate([{$match:{'payment.status':'Paid'}},{$group:{_id:null,total:{$sum:'$payment.advanceAmount'}}}]);
      filename = 'aashray_platform_report.csv';
      csvContent = [`"AAshray Platform Report"`,`"Generated On","${new Date().toLocaleString('en-IN')}"`,`""`,`"PLATFORM SUMMARY"`,`"Metric","Value"`,`"Total Properties","${tp}"`,`"Verified Properties","${vp}"`,`"Pending Verification","${pp}"`,`"Total Users","${tu}"`,`"Total Owners","${to}"`,`"Cities Covered","${cities.length}"`,`""`,`"BOOKING SUMMARY"`,`"Total Bookings","${tb}"`,`"Paid Bookings","${pb}"`,`"Total Revenue (INR)","${(rev[0]?.total||0).toLocaleString('en-IN')}"`,`"Verification Rate","${tp>0?Math.round(vp/tp*100):0}%"`].join('\n');
    } else {
      return res.status(400).json({ success: false, message: 'Invalid export type' });
    }

    const bom = '\uFEFF';
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(bom + csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/properties/pending
exports.getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.find({ verificationStatus: 'Pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/properties/:id/status
exports.updatePropertyStatus = async (req, res) => {
  try {
    const { verificationStatus, isActive } = req.body;
    const update = { verificationStatus };
    if (verificationStatus === 'Verified') update.isActive = true;
    if (verificationStatus === 'Rejected') update.isActive = false;
    if (isActive !== undefined) update.isActive = isActive;

    const property = await Property.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('owner', 'name email');
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    res.json({ success: true, property, message: `Property ${verificationStatus}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/stats
exports.getAdminStats = async (req, res) => {
  try {
    const [totalProperties, pendingApprovals, verifiedProperties, totalUsers, totalOwners, totalBookings] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ verificationStatus: 'Pending' }),
      Property.countDocuments({ verificationStatus: 'Verified' }),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'owner' }),
      Booking.countDocuments()
    ]);

    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('tenant', 'name')
      .populate('property', 'name');

    const recentProperties = await Property.find({ verificationStatus: 'Pending' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('owner', 'name email');

    res.json({
      success: true,
      stats: { totalProperties, pendingApprovals, verifiedProperties, totalUsers, totalOwners, totalBookings },
      recentBookings,
      recentProperties
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/export/:type  — download data as CSV
exports.exportData = async (req, res) => {
  try {
    const { type } = req.params;

    let csvContent = '';
    let filename = '';

    if (type === 'properties') {
      const properties = await Property.find()
        .populate('owner', 'name email phone')
        .sort({ createdAt: -1 });

      filename = 'aashray_properties.csv';
      const headers = ['ID', 'Name', 'Type', 'Gender', 'City', 'Area', 'State', 'Pincode',
        'Monthly Rent', 'Deposit', 'Amenities', 'Verification Status', 'Is Active',
        'Owner Name', 'Owner Email', 'Owner Phone', 'Total Rooms', 'Available Rooms',
        'Overall Rating', 'Review Count', 'Created At'];

      const rows = properties.map(p => [
        p._id, p.name, p.type, p.gender,
        p.address?.city, p.address?.area, p.address?.state, p.address?.pincode,
        p.pricing?.monthly, p.pricing?.deposit,
        (p.amenities || []).join('; '),
        p.verificationStatus, p.isActive,
        p.owner?.name, p.owner?.email, p.owner?.phone,
        p.availability?.totalRooms, p.availability?.availableRooms,
        p.ratings?.overall, p.ratings?.count,
        new Date(p.createdAt).toLocaleDateString('en-IN')
      ]);

      csvContent = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

    } else if (type === 'pending') {
      const properties = await Property.find({ verificationStatus: 'Pending' })
        .populate('owner', 'name email phone')
        .sort({ createdAt: -1 });

      filename = 'aashray_pending_properties.csv';
      const headers = ['ID', 'Name', 'Type', 'Gender', 'City', 'Area',
        'Monthly Rent', 'Deposit', 'Owner Name', 'Owner Email', 'Owner Phone', 'Submitted On'];

      const rows = properties.map(p => [
        p._id, p.name, p.type, p.gender,
        p.address?.city, p.address?.area,
        p.pricing?.monthly, p.pricing?.deposit,
        p.owner?.name, p.owner?.email, p.owner?.phone,
        new Date(p.createdAt).toLocaleDateString('en-IN')
      ]);

      csvContent = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

    } else if (type === 'owners') {
      const owners = await User.find({ role: 'owner' })
        .select('-password')
        .sort({ createdAt: -1 });

      const propCounts = await Property.aggregate([
        { $group: { _id: '$owner', count: { $sum: 1 } } }
      ]);
      const countMap = {};
      propCounts.forEach(p => { countMap[p._id.toString()] = p.count; });

      filename = 'aashray_owners.csv';
      const headers = ['ID', 'Name', 'Email', 'Phone', 'Total Listings', 'Joined On'];

      const rows = owners.map(u => [
        u._id, u.name, u.email, u.phone || '',
        countMap[u._id.toString()] || 0,
        new Date(u.createdAt).toLocaleDateString('en-IN')
      ]);

      csvContent = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

    } else if (type === 'users') {
      const users = await User.find({ role: 'user' })
        .select('-password')
        .sort({ createdAt: -1 });

      filename = 'aashray_users.csv';
      const headers = ['ID', 'Name', 'Email', 'Phone', 'Preferred City',
        'Budget', 'Tenant Type', 'Diet Type', 'Joined On'];

      const rows = users.map(u => [
        u._id, u.name, u.email, u.phone || '',
        u.preferences?.preferredCity || '',
        u.preferences?.budget || '',
        u.preferences?.tenantType || '',
        u.preferences?.dietType || '',
        new Date(u.createdAt).toLocaleDateString('en-IN')
      ]);

      csvContent = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

    } else if (type === 'bookings') {
      const bookings = await Booking.find()
        .populate('property', 'name type address')
        .populate('tenant', 'name email phone')
        .populate('owner', 'name email')
        .sort({ createdAt: -1 });

      filename = 'aashray_bookings.csv';
      const headers = ['Booking ID', 'Property Name', 'Property Type', 'City',
        'Tenant Name', 'Tenant Email', 'Tenant Phone',
        'Owner Name', 'Owner Email',
        'Move-in Date', 'Duration (months)', 'Booking Type',
        'Advance Amount', 'Total Rent', 'Payment Status',
        'Booking Status', 'Created On'];

      const rows = bookings.map(b => [
        b._id,
        b.property?.name, b.property?.type, b.property?.address?.city,
        b.tenant?.name, b.tenant?.email, b.tenant?.phone || '',
        b.owner?.name, b.owner?.email,
        b.moveInDate ? new Date(b.moveInDate).toLocaleDateString('en-IN') : '',
        b.duration, b.bookingType,
        b.payment?.advanceAmount, b.payment?.totalRent, b.payment?.status,
        b.status,
        new Date(b.createdAt).toLocaleDateString('en-IN')
      ]);

      csvContent = [headers, ...rows].map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');

    } else if (type === 'all') {
      // Full platform report — summary sheet
      const [totalProps, verifiedProps, pendingProps, totalUsers, totalOwners, totalBookings, paidBookings] = await Promise.all([
        Property.countDocuments(),
        Property.countDocuments({ verificationStatus: 'Verified' }),
        Property.countDocuments({ verificationStatus: 'Pending' }),
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'owner' }),
        Booking.countDocuments(),
        Booking.countDocuments({ 'payment.status': 'Paid' })
      ]);

      const cities = await Property.distinct('address.city', { isActive: true });
      const revenueResult = await Booking.aggregate([
        { $match: { 'payment.status': 'Paid' } },
        { $group: { _id: null, total: { $sum: '$payment.advanceAmount' } } }
      ]);
      const totalRevenue = revenueResult[0]?.total || 0;

      filename = 'aashray_platform_report.csv';
      csvContent = [
        '"AAshray Platform Report"',
        `"Generated On","${new Date().toLocaleString('en-IN')}"`,
        '',
        '"PLATFORM SUMMARY"',
        '"Metric","Value"',
        `"Total Properties","${totalProps}"`,
        `"Verified Properties","${verifiedProps}"`,
        `"Pending Verification","${pendingProps}"`,
        `"Rejected Properties","${totalProps - verifiedProps - pendingProps}"`,
        `"Total Registered Users","${totalUsers}"`,
        `"Total Property Owners","${totalOwners}"`,
        `"Cities Covered","${cities.length}"`,
        `"Cities List","${cities.join('; ')}"`,
        '',
        '"BOOKING SUMMARY"',
        `"Total Bookings","${totalBookings}"`,
        `"Paid Bookings","${paidBookings}"`,
        `"Total Advance Collected (INR)","${totalRevenue.toLocaleString('en-IN')}"`,
        `"Verification Rate","${totalProps > 0 ? Math.round((verifiedProps / totalProps) * 100) : 0}%"`,
      ].join('\n');

    } else {
      return res.status(400).json({ success: false, message: 'Invalid export type' });
    }

    // Add UTF-8 BOM for Excel compatibility with Indian characters
    const bom = '\uFEFF';
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(bom + csvContent);

  } catch (error) {
    console.error('Export error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
