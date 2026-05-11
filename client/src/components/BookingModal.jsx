// components/BookingModal.jsx - Full Razorpay payment: UPI, QR, Cards, Net Banking, Wallets
import { useState } from 'react';
import { createOrder, verifyPayment } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const BookingModal = ({ property, onClose, bookingType = 'Regular' }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [moveInDate, setMoveInDate] = useState('');
  const [duration, setDuration] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null); // payment receipt after success

  const monthly   = property?.pricing?.monthly || 0;
  const deposit   = property?.pricing?.deposit || 0;
  const advanceAmount = bookingType === 'Trial'
    ? Math.round(monthly * 0.1)
    : Math.round(monthly * 0.3);

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    if (!moveInDate) { setError('Please select a move-in date'); return; }
    if (!monthly)    { setError('Property pricing is unavailable'); return; }

    if (typeof window.Razorpay === 'undefined') {
      setError('Razorpay SDK not loaded. Please refresh the page.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderRes = await createOrder({
        propertyId: property._id,
        moveInDate,
        duration,
        bookingType
      });

      const { orderId, amount, bookingId, key } = orderRes.data;
      if (!orderId || !key) {
        setError('Could not create payment order. Please try again.');
        setLoading(false);
        return;
      }

      const options = {
        key,
        amount: amount * 100,          // paise
        currency: 'INR',
        name: 'AAshray',
        description: `${bookingType === 'Trial' ? '3-Day Trial' : 'Advance Booking'} — ${property.name}`,
        image: 'https://i.imgur.com/n5tjHFD.png', // AAshray logo placeholder
        order_id: orderId,

        // ── Pre-fill user details ──
        prefill: {
          name:    user.name    || '',
          email:   user.email   || '',
          contact: user.phone   || ''
        },

        // ── Enable ALL payment methods explicitly ──
        config: {
          display: {
            blocks: {
              utib: { name: 'Pay via UPI', instruments: [{ method: 'upi' }] },
              other: {
                name: 'Other Payment Methods',
                instruments: [
                  { method: 'card' },
                  { method: 'netbanking' },
                  { method: 'wallet' },
                  { method: 'emi' }
                ]
              }
            },
            sequence: ['block.utib', 'block.other'],
            preferences: { show_default_blocks: true }
          }
        },

        theme: {
          color: '#0ea5e9',
          hide_topbar: false
        },

        // ── Notes shown on Razorpay dashboard ──
        notes: {
          property_name: property.name,
          property_city: property.address?.city || '',
          booking_type:  bookingType,
          tenant_name:   user.name,
          tenant_email:  user.email,
          owner_name:    property.owner?.name || '',
          platform:      'AAshray'
        },

        // ── Success handler ──
        handler: async (response) => {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              bookingId
            });

            // Show receipt
            setReceipt({
              paymentId:   response.razorpay_payment_id,
              orderId:     response.razorpay_order_id,
              amount:      amount,
              property:    property.name,
              city:        property.address?.city,
              bookingType,
              moveInDate,
              duration,
              paidAt:      new Date().toLocaleString('en-IN')
            });
            setLoading(false);
          } catch {
            setError('Payment received but verification failed. Save your Payment ID: ' + response.razorpay_payment_id);
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment cancelled. You can try again.');
          },
          confirm_close: true,
          escape: false
        }
      };

      const rzp = new window.Razorpay(options);

      rzp.on('payment.failed', (resp) => {
        const reason = resp.error?.description || resp.error?.reason || 'Unknown error';
        setError(`Payment failed: ${reason}. Please try a different payment method.`);
        setLoading(false);
      });

      rzp.open();

    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Booking failed. Please try again.');
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  // ── Payment Receipt Screen ──
  if (receipt) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          {/* Success header */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-6 text-white text-center">
            <div className="text-5xl mb-2">✅</div>
            <h3 className="font-extrabold text-xl">Payment Successful!</h3>
            <p className="text-emerald-100 text-sm mt-1">Your booking is confirmed</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Receipt details */}
            <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Payment ID</span>
                <span className="font-mono font-semibold text-gray-800 text-xs">{receipt.paymentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Amount Paid</span>
                <span className="font-bold text-emerald-600 text-base">₹{receipt.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Property</span>
                <span className="font-semibold text-gray-800 text-right max-w-[55%]">{receipt.property}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">City</span>
                <span className="font-semibold text-gray-800">{receipt.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Booking Type</span>
                <span className="font-semibold text-gray-800">{receipt.bookingType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Move-in Date</span>
                <span className="font-semibold text-gray-800">
                  {new Date(receipt.moveInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              {receipt.bookingType === 'Regular' && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-semibold text-gray-800">{receipt.duration} month(s)</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Paid At</span>
                <span className="font-semibold text-gray-800">{receipt.paidAt}</span>
              </div>
            </div>

            {/* Info note */}
            <div className="bg-sky-50 rounded-xl p-3 text-xs text-sky-700 border border-sky-100">
              📧 A confirmation has been recorded. The owner has been notified of your booking.
              Your rent agreement will be available in your dashboard.
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { onClose(); navigate('/dashboard'); }}
                className="flex-1 py-3 bg-sky-600 text-white rounded-xl font-bold text-sm hover:bg-sky-700 transition"
              >
                Go to Dashboard
              </button>
              <button
                onClick={onClose}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Booking Form ──
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-sky-600 to-emerald-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">
                {bookingType === 'Trial' ? '🎯 3-Day Trial Stay' : '🏠 Book This Property'}
              </h3>
              <p className="text-sky-100 text-sm mt-0.5 line-clamp-1">{property?.name}</p>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition text-lg">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Pricing Summary */}
          <div className="bg-sky-50 rounded-2xl p-4 space-y-2 border border-sky-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Monthly Rent</span>
              <span className="font-semibold text-gray-800">₹{monthly.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Security Deposit</span>
              <span className="font-semibold text-gray-800">₹{deposit.toLocaleString('en-IN')}</span>
            </div>
            <div className="border-t border-sky-200 pt-2 flex justify-between items-center">
              <span className="font-bold text-sky-700 text-sm">
                {bookingType === 'Trial' ? 'Trial Amount (10%)' : 'Advance to Pay (30%)'}
              </span>
              <span className="font-extrabold text-sky-700 text-xl">
                ₹{advanceAmount.toLocaleString('en-IN')}
              </span>
            </div>
            {bookingType === 'Trial' && (
              <p className="text-xs text-purple-600 font-medium bg-purple-50 rounded-lg px-3 py-1.5">
                🎯 Stay 3 days · Full refund if not satisfied · No commitment
              </p>
            )}
          </div>

          {/* Payment methods info */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-500 font-medium">Pay via:</span>
            {['📱 UPI', '🏦 Net Banking', '💳 Cards', '👛 Wallets', '📷 QR Code'].map(m => (
              <span key={m} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">{m}</span>
            ))}
          </div>

          {/* Move-in Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Move-in Date <span className="text-red-500">*</span>
            </label>
            <input type="date" min={today} value={moveInDate}
              onChange={e => setMoveInDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
          </div>

          {/* Duration */}
          {bookingType === 'Regular' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Duration</label>
              <select value={duration} onChange={e => setDuration(+e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                {[1, 2, 3, 6, 11, 12].map(m => (
                  <option key={m} value={m}>
                    {m} month{m > 1 ? 's' : ''} — ₹{(monthly * m).toLocaleString('en-IN')} total
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-start gap-2">
              <span className="flex-shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Refund guarantee */}
          <div className="flex items-start gap-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <span className="text-emerald-500 text-lg flex-shrink-0">🔒</span>
            <p className="text-xs text-emerald-700">
              <strong>100% Refund Guarantee:</strong> Cancel anytime and get your full advance back within 5-7 business days.
            </p>
          </div>

          {/* Pay Button */}
          <button onClick={handleBook} disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-sky-600 to-emerald-600 text-white rounded-2xl font-bold text-sm hover:opacity-90 transition disabled:opacity-60 shadow-lg">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Opening Payment Gateway...
              </span>
            ) : `Pay ₹${advanceAmount.toLocaleString('en-IN')} Securely`}
          </button>

          <p className="text-center text-xs text-gray-400">
            🔐 256-bit SSL · Powered by Razorpay · RBI Compliant
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
