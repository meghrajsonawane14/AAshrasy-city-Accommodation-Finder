// components/Navbar.jsx - Sticky navbar with language switcher + auth-aware links
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang, LANGUAGES } from '../context/LanguageContext';
import { useT } from '../i18n/translations';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { user, logout } = useAuth();
  const { lang, changeLang } = useLang();
  const t = useT(lang);
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'owner') return '/owner';
    return '/dashboard';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  const currentLang = LANGUAGES.find(l => l.code === lang);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-xl">A</span>
            </div>
            <span className="font-bold text-xl text-gray-900">
              AA<span className="text-sky-600">shray</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className={`font-medium text-sm hover:text-sky-600 transition ${isActive('/') ? 'text-sky-600' : 'text-gray-600'}`}>
              {t.nav.home}
            </Link>
            <Link to="/search" className={`font-medium text-sm hover:text-sky-600 transition ${isActive('/search') ? 'text-sky-600' : 'text-gray-600'}`}>
              {t.nav.browse}
            </Link>
            <a href="/#how" className="font-medium text-sm text-gray-600 hover:text-sky-600 transition">
              {t.nav.howItWorks}
            </a>
            <a href="/#about" className="font-medium text-sm text-gray-600 hover:text-sky-600 transition">
              {t.nav.about}
            </a>
            <a href="/#contact" className="font-medium text-sm text-gray-600 hover:text-sky-600 transition">
              {t.nav.contact}
            </a>
          </div>

          {/* Right side: Language switcher + Auth */}
          <div className="hidden md:flex items-center gap-3">

            {/* ── Language Switcher ── */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(o => !o)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
              >
                <span>{currentLang?.flag}</span>
                <span className="hidden sm:inline">{currentLang?.nativeLabel}</span>
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {langOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden z-50 min-w-[140px]">
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      onClick={() => { changeLang(l.code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition hover:bg-sky-50 ${
                        lang === l.code ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-gray-700'
                      }`}
                    >
                      <span className="text-base">{l.flag}</span>
                      <span>{l.nativeLabel}</span>
                      {lang === l.code && <span className="ml-auto text-sky-500">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth buttons */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link to={getDashboardLink()}
                  className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-700 rounded-xl text-sm font-medium hover:bg-sky-100 transition">
                  <div className="w-6 h-6 bg-sky-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  {user.name?.split(' ')[0]}
                </Link>
                <button onClick={handleLogout}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition font-medium">
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-xl font-medium transition">
                  {t.nav.login}
                </Link>
                <Link to="/register" className="px-5 py-2 bg-sky-600 text-white rounded-xl text-sm font-semibold hover:bg-sky-700 transition shadow-sm">
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>

          {/* Mobile: lang + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            {/* Mobile language switcher */}
            <div className="relative">
              <button onClick={() => setLangOpen(o => !o)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium">
                <span>{currentLang?.flag}</span>
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden z-50 min-w-[130px]">
                  {LANGUAGES.map(l => (
                    <button key={l.code} onClick={() => { changeLang(l.code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs transition hover:bg-sky-50 ${lang === l.code ? 'bg-sky-50 text-sky-700 font-semibold' : 'text-gray-700'}`}>
                      <span>{l.flag}</span><span>{l.nativeLabel}</span>
                      {lang === l.code && <span className="ml-auto text-sky-500">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition" aria-label="Toggle menu">
              {isOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-4 space-y-2">
            <Link to="/" onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">{t.nav.home}</Link>
            <Link to="/search" onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">{t.nav.browse}</Link>
            <a href="/#how" onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">{t.nav.howItWorks}</a>
            <a href="/#about" onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">{t.nav.about}</a>
            <div className="pt-2 border-t border-gray-100">
              {user ? (
                <>
                  <Link to={getDashboardLink()} onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-sky-600 font-medium">{t.nav.dashboard}</Link>
                  <button onClick={handleLogout} className="block w-full text-left py-2 px-3 rounded-lg text-red-600 font-medium">{t.nav.logout}</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="block py-2 px-3 rounded-lg text-gray-700 font-medium">{t.nav.login}</Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="block mt-2 py-3 px-3 bg-sky-600 text-white rounded-xl text-center font-semibold">{t.nav.register}</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Close lang dropdown on outside click */}
      {langOpen && <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />}
    </nav>
  );
};

export default Navbar;
