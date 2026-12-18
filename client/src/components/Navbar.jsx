import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import useBodyScrollLock from '../hooks/useBodyScrollLock';
import { PhoneIcon, ShoppingBagIcon } from './Icons';
import { CONTACT } from '../data';

const LINKS = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/services', 'Services'],
  ['/appointment', 'Appointment'],
  // ['/astrologer', 'Astrologer'],
  // ['/pricing', 'Pricing'],
  ['/contact', 'Contact'],
  ['/shop', 'Shop'],
];

export default function Navbar() {
  const { user, logout, setModal } = useAuth();
  const [open, setOpen] = useState(false);
  const [bgAlpha, setBgAlpha] = useState(0.97);
  const nav = useNavigate();
  const location = useLocation();

  useBodyScrollLock(open);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, scrollY / docHeight) : Math.min(1, scrollY / 900);
      // Smoothly becomes more transparent as user scrolls down toward the bottom
      const alpha = Math.max(0.24, Number((0.97 - ratio * 0.73).toFixed(3)));
      setBgAlpha(alpha);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header
        style={{ backgroundColor: `rgba(75, 3, 11, ${bgAlpha})` }}
        className="fixed top-0 inset-x-0 z-40 backdrop-blur-md shadow-lg border-b-2 border-gold transition-[background-color] duration-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[76px] sm:h-[82px] flex items-center justify-between gap-3">
          <Link to="/" className="shrink-0" aria-label="Acharya Rekhaa Home">
            <Logo size="nav" />
          </Link>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-5">
            {LINKS.map(([p, n]) => {
              const isShop = p === '/shop';
              return (
                <NavLink
                  key={p}
                  to={p}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 text-[15px] xl:text-base font-bold tracking-wide py-1 border-b-2 transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] ${
                      isShop
                        ? isActive
                          ? 'text-gold border-gold bg-black/25 px-3 py-1 rounded-full'
                          : 'text-gold border-transparent bg-black/20 hover:bg-gold hover:text-maroon px-3 py-1 rounded-full'
                        : isActive
                        ? 'text-gold border-gold'
                        : 'text-white border-transparent hover:text-gold'
                    }`
                  }
                >
                  {isShop && <ShoppingBagIcon className="w-4 h-4 shrink-0" />}
                  <span>{n}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin' : '/user/dashboard'}
                  className="text-[15px] font-bold text-gold hover:underline px-2 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                >
                  Dashboard
                </Link>
                <button
                  className="btn !py-1.5 !px-4 text-sm"
                  onClick={() => {
                    logout();
                    nav('/');
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <button className="btn !py-1.5 !px-5 text-sm shadow-md" onClick={() => setModal(true)}>
                Consult Now
              </button>
            )}
          </div>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gold/70 bg-black/25 text-gold hover:bg-gold hover:text-maroon transition"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-6 h-6">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Right-to-Left Slide Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!open}
      >
        <div
          className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        />

        <aside
          className={`fixed top-0 right-0 h-full w-72 sm:w-80 max-w-[85vw] bg-maroon text-white shadow-2xl border-l-2 border-gold flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between px-4 h-[68px] border-b border-gold/30 shrink-0">
            <Logo size="drawer" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="w-9 h-9 rounded-lg border border-gold/40 text-gold flex items-center justify-center hover:bg-gold hover:text-maroon transition text-xl font-bold"
            >
              ×
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
            {LINKS.map(([p, n]) => {
              const isShop = p === '/shop';
              return (
                <NavLink
                  key={p}
                  to={p}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl text-base font-bold transition-all ${
                      isActive
                        ? 'bg-gold text-maroon shadow'
                        : 'text-white/95 hover:bg-white/10 hover:text-gold'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    {isShop && <ShoppingBagIcon className="w-4 h-4" />}
                    {n}
                  </span>
                  <span className="text-xs opacity-70">→</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gold/30 space-y-3 bg-[#320207]/80 shrink-0">
            <a
              href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 text-xs text-amber-200 hover:text-gold"
            >
              <PhoneIcon className="w-4 h-4 text-gold shrink-0" />
              <span>Helpline: {CONTACT.phone}</span>
            </a>

            {user ? (
              <div className="flex gap-2">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/user/dashboard'}
                  onClick={() => setOpen(false)}
                  className="btn-outline !text-gold !border-gold flex-1 text-sm !py-2"
                >
                  Dashboard
                </Link>
                <button
                  className="btn flex-1 text-sm !py-2"
                  onClick={() => {
                    logout();
                    setOpen(false);
                    nav('/');
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                className="btn w-full text-sm"
                onClick={() => {
                  setOpen(false);
                  setModal(true);
                }}
              >
                Consult Now
              </button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
