// pages/Register.jsx - Registration page for User and Owner roles
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

const Register = () => {
  const [role, setRole] = useState('user');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const { lang } = useLang();
  const t = useT(lang).register;
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({ ...form, role });
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'owner') navigate('/owner');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'user',  label: t.roles.user,  icon: '🎓' },
    { id: 'owner', label: t.roles.owner, icon: '🏠' },
  ];

  const inp = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm";

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-emerald-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
            <span className="text-white font-bold text-2xl">A</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{t.title}</h2>
          <p className="text-gray-500 text-sm mt-1">{t.sub}</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-2 mb-6 bg-gray-50 p-1.5 rounded-2xl">
          {roles.map(r => (
            <button key={r.id} type="button" onClick={() => setRole(r.id)}
              className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition flex flex-col items-center gap-1 ${
                role === r.id ? 'bg-white shadow-sm text-sky-600' : 'text-gray-500 hover:text-gray-700'
              }`}>
              <span className="text-lg">{r.icon}</span>
              <span className="leading-tight text-center">{r.label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.name}</label>
            <input type="text" required placeholder="Rahul Sharma" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
            <input type="email" required placeholder="rahul@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.phone}</label>
            <input type="tel" placeholder="+91 98765 43210" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} className={inp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
            <input type="password" required minLength={6} placeholder={t.passwordHint} value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} className={inp} />
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-emerald-600 text-white rounded-xl font-semibold text-sm hover:opacity-90 transition disabled:opacity-60 shadow-md">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t.creating}
              </span>
            ) : `${t.btn} ${roles.find(r => r.id === role)?.label}`}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          {t.haveAccount}{' '}
          <Link to="/login" className="text-sky-600 font-semibold hover:underline">{t.loginLink}</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
