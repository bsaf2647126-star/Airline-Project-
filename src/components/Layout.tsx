import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, CheckCircle2, Info, AlertCircle, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './AirlineMark';

export const Layout: React.FC = () => {
  const { state, toast, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      isActive
        ? 'text-[#102C4E] border-b-2 border-[#2586C7]'
        : 'text-[#263746]/80 hover:text-[#102C4E]'
    }`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#263746]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/book" className={navLinkClass}>
              Book Flights
            </NavLink>
            <NavLink to="/airlines" className={navLinkClass}>
              Airlines
            </NavLink>
            <NavLink to="/destinations" className={navLinkClass}>
              Destinations
            </NavLink>
            <NavLink to="/manage-booking" className={navLinkClass}>
              Manage Booking
            </NavLink>
          </nav>

          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {state.currentUser ? (
              <>
                <Link
                  to={state.currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102C4E] hover:text-[#2586C7] whitespace-nowrap shrink-0 transition-colors"
                >
                  {state.currentUser.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 text-[#D6AE68]" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4 text-[#2586C7]" />
                  )}
                  {state.currentUser.role === 'admin' ? 'Admin Portal' : 'Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#263746] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#102C4E] hover:text-[#2586C7] transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#102C4E] rounded-lg hover:bg-[#0B1F38] transition-colors whitespace-nowrap shrink-0"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#102C4E] hover:bg-slate-100"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {[
              { to: '/', label: 'Home' },
              { to: '/book', label: 'Book Flights' },
              { to: '/airlines', label: 'Airlines' },
              { to: '/destinations', label: 'Destinations' },
              { to: '/manage-booking', label: 'Manage Booking' },
              { to: '/baggage', label: 'Baggage Information' },
              { to: '/policies', label: 'Travel Policies' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-3 text-sm font-medium text-[#263746] hover:bg-[#F5F8FC] rounded-lg"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {state.currentUser ? (
                <>
                  <Link
                    to={state.currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 px-3 text-sm font-medium text-center text-white bg-[#102C4E] rounded-lg"
                  >
                    {state.currentUser.role === 'admin' ? 'Admin Portal' : 'Customer Dashboard'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="py-2.5 px-3 text-sm font-medium text-[#263746] border border-slate-300 rounded-lg"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-sm font-medium text-center text-[#102C4E] border border-slate-300 rounded-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-sm font-medium text-center text-white bg-[#102C4E] rounded-lg"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#102C4E] text-white/85 mt-auto no-print">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">
              Pakistan-based international and domestic flight booking portal partnering with six trusted carriers across the Gulf, Europe, and South Asia.
            </p>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-white mb-4">Traveler Links</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/book" className="hover:text-[#D6AE68] transition-colors">Book Flights</Link></li>
              <li><Link to="/airlines" className="hover:text-[#D6AE68] transition-colors">Partner Airlines</Link></li>
              <li><Link to="/destinations" className="hover:text-[#D6AE68] transition-colors">Destinations</Link></li>
              <li><Link to="/manage-booking" className="hover:text-[#D6AE68] transition-colors">Manage Booking</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-white mb-4">Fare &amp; Travel Info</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/baggage" className="hover:text-[#D6AE68] transition-colors">Baggage Information</Link></li>
              <li><Link to="/policies" className="hover:text-[#D6AE68] transition-colors">Travel Policies</Link></li>
              <li><Link to="/login" className="hover:text-[#D6AE68] transition-colors">Customer Portal</Link></li>
              <li><Link to="/admin" className="hover:text-[#D6AE68] transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-semibold text-white mb-4">Customer Support</h3>
            <div className="space-y-2 text-sm text-white/70">
              <p>Karachi · Lahore · Islamabad</p>
              <p className="tabular-nums text-white">+92 21 111 637 434</p>
              <p>support@meridiansky.pk</p>
              <p className="text-xs text-white/50 pt-2">Daily assistance: 08:00 – 22:00 PKT</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <p>© {new Date().getFullYear()} Meridian Sky Travel Services. All rights reserved.</p>
            <p>All fares displayed in PKR · Local card tax applies per configured rules</p>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg bg-[#102C4E] text-white text-sm border border-white/10"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#D6AE68] mt-0.5 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-300 mt-0.5 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#A9C9E8] mt-0.5 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};
