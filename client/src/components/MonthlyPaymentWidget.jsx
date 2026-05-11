// components/MonthlyPaymentWidget.jsx - Monthly payment planner with 0% interest option
import { useState } from 'react';

const PLANS = [
  {
    id: 'full',
    label: 'Pay Full Advance',
    desc: 'Pay 30% now, rest monthly',
    interestRate: 0,
    badge: '✅ Recommended',
    badgeColor: 'bg-emerald-100 text-emerald-700',
    highlight: true,
  },
  {
    id: 'split2',
    label: 'Split in 2 Months',
    desc: 'Pay 15% now + 15% next month',
    interestRate: 0,
    badge: '0% Interest',
    badgeColor: 'bg-sky-100 text-sky-700',
    highlight: false,
  },
  {
    id: 'split3',
    label: 'Split in 3 Months',
    desc: 'Pay 10% now + 10% × 2 months',
    interestRate: 0,
    badge: '0% Interest',
    badgeColor: 'bg-sky-100 text-sky-700',
    highlight: false,
  },
  {
    id: 'emi6',
    label: '6-Month EMI',
    desc: 'Spread deposit over 6 months',
    interestRate: 1.5,
    badge: '1.5% p.m.',
    badgeColor: 'bg-amber-100 text-amber-700',
    highlight: false,
  },
];

const MonthlyPaymentWidget = ({ monthly, deposit }) => {
  const [selected, setSelected] = useState('full');
  const [showDetails, setShowDetails] = useState(false);

  const advance = Math.round(monthly * 0.3);

  const calcPlan = (plan) => {
    switch (plan.id) {
      case 'full':
        return {
          payNow: advance,
          schedule: [{ month: 'Now', amount: advance, note: '30% advance' }],
          totalExtra: 0
        };
      case 'split2':
        return {
          payNow: Math.round(advance / 2),
          schedule: [
            { month: 'Now',     amount: Math.round(advance / 2), note: '15% advance' },
            { month: 'Month 2', amount: Math.round(advance / 2), note: '15% balance' },
          ],
          totalExtra: 0
        };
      case 'split3':
        return {
          payNow: Math.round(advance / 3),
          schedule: [
            { month: 'Now',     amount: Math.round(advance / 3), note: '10% advance' },
            { month: 'Month 2', amount: Math.round(advance / 3), note: '10% balance' },
            { month: 'Month 3', amount: Math.round(advance / 3), note: '10% balance' },
          ],
          totalExtra: 0
        };
      case 'emi6': {
        const emi = Math.round((deposit * (1 + 0.015 * 6)) / 6);
        return {
          payNow: emi,
          schedule: Array.from({ length: 6 }, (_, i) => ({
            month: `Month ${i + 1}`, amount: emi, note: 'EMI'
          })),
          totalExtra: Math.round(deposit * 0.015 * 6)
        };
      }
      default: return { payNow: advance, schedule: [], totalExtra: 0 };
    }
  };

  const activePlan = PLANS.find(p => p.id === selected);
  const calc = calcPlan(activePlan);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">💳</span>
        <div>
          <h3 className="font-bold text-gray-900 text-sm">Monthly Payment Options</h3>
          <p className="text-xs text-gray-500">Choose how you want to pay the advance</p>
        </div>
      </div>

      {/* Plan selector */}
      <div className="space-y-2 mb-4">
        {PLANS.map(plan => {
          const c = calcPlan(plan);
          const isSelected = selected === plan.id;
          return (
            <button key={plan.id} onClick={() => setSelected(plan.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition text-left ${
                isSelected
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}>
              <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${isSelected ? 'border-sky-500 bg-sky-500' : 'border-gray-300'}`}>
                  {isSelected && <div className="w-full h-full rounded-full bg-white scale-50" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{plan.label}</p>
                  <p className="text-xs text-gray-500">{plan.desc}</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className="text-sm font-bold text-gray-900">₹{c.payNow.toLocaleString('en-IN')}</p>
                <p className="text-xs text-gray-400">pay now</p>
                <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${plan.badgeColor}`}>
                  {plan.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected plan details */}
      <div className="bg-gray-50 rounded-xl p-3 mb-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-gray-700">Payment Schedule</p>
          <button onClick={() => setShowDetails(v => !v)} className="text-xs text-sky-600 hover:underline">
            {showDetails ? 'Hide' : 'Show'} details
          </button>
        </div>

        {showDetails && (
          <div className="space-y-1.5 mb-2">
            {calc.schedule.map((s, i) => (
              <div key={i} className="flex justify-between text-xs">
                <span className="text-gray-500">{s.month} <span className="text-gray-400">({s.note})</span></span>
                <span className="font-semibold text-gray-800">₹{s.amount.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
          <span className="text-gray-600 font-medium">Pay Now</span>
          <span className="font-extrabold text-sky-600">₹{calc.payNow.toLocaleString('en-IN')}</span>
        </div>
        {calc.totalExtra > 0 && (
          <div className="flex justify-between text-xs mt-1">
            <span className="text-amber-600">Interest charges</span>
            <span className="font-semibold text-amber-600">+₹{calc.totalExtra.toLocaleString('en-IN')}</span>
          </div>
        )}
      </div>

      {/* 0% interest note */}
      {activePlan.interestRate === 0 && (
        <div className="flex items-center gap-2 p-2.5 bg-emerald-50 rounded-xl border border-emerald-100">
          <span className="text-emerald-500">✅</span>
          <p className="text-xs text-emerald-700 font-medium">
            Zero interest! No extra charges on this plan.
          </p>
        </div>
      )}

      {/* Monthly rent reminder */}
      <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between text-xs text-gray-500">
        <span>Monthly rent (ongoing)</span>
        <span className="font-semibold text-gray-700">₹{monthly.toLocaleString('en-IN')}/month</span>
      </div>
    </div>
  );
};

export default MonthlyPaymentWidget;
