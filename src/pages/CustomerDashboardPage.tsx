import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Calendar, UserCheck, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';
import { exportTicketPdf } from '../utils/exports';

export const CustomerDashboardPage: React.FC = () => {
  const { state, updateUserProfile, getAirline } = useApp();
  const user = state.currentUser;

  const [tab, setTab] = useState<'upcoming' | 'previous' | 'payments' | 'profile'>('upcoming');
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [nationality, setNationality] = useState(user?.nationality || 'Pakistan');
  const [documentNumber, setDocumentNumber] = useState(user?.documentNumber || '');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-3">
          Customer sign-in required
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Sign in to access your upcoming trips, payment receipts, and profile settings.
        </p>
        <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-semibold">
          Go to Login
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const myBookings = state.bookings.filter(
    (b) => b.userId === user.id || b.contactEmail.toLowerCase() === user.email.toLowerCase()
  );
  const upcoming = myBookings.filter((b) => b.departureDate >= today && b.status !== 'Cancelled');
  const previous = myBookings.filter((b) => b.departureDate < today || b.status === 'Cancelled');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-1">Customer Dashboard</p>
          <h1 className="font-[var(--font-display)] text-3xl font-bold text-[#102C4E]">
            Welcome, {user.fullName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{user.email}</p>
        </div>
        <Link
          to="/book"
          className="px-5 py-2.5 rounded-lg bg-[#2586C7] hover:bg-[#1B6CA3] text-white text-sm font-semibold whitespace-nowrap w-fit"
        >
          Book New Flight
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <Calendar className="w-6 h-6 text-[#2586C7]" />
          <div>
            <p className="text-xs text-slate-500">Upcoming Trips</p>
            <p className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] tabular-nums">{upcoming.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <UserCheck className="w-6 h-6 text-[#D6AE68]" />
          <div>
            <p className="text-xs text-slate-500">Total Bookings</p>
            <p className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] tabular-nums">{myBookings.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
          <CreditCard className="w-6 h-6 text-[#102C4E]" />
          <div>
            <p className="text-xs text-slate-500">Total Spend</p>
            <p className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] tabular-nums">
              {formatPkr(myBookings.reduce((s, b) => s + b.totalAmountPkr, 0))}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit mb-6">
        {(
          [
            { id: 'upcoming', label: 'Upcoming Bookings' },
            { id: 'previous', label: 'Previous Trips' },
            { id: 'payments', label: 'Payment History' },
            { id: 'profile', label: 'Profile' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === t.id ? 'bg-[#102C4E] text-white' : 'text-slate-600 hover:text-[#102C4E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'upcoming' || tab === 'previous') && (
        <div className="space-y-4">
          {(tab === 'upcoming' ? upcoming : previous).length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No {tab} bookings found under this account.
            </div>
          ) : (
            (tab === 'upcoming' ? upcoming : previous).map((b) => {
              const airline = getAirline(b.outboundAirlineCode);
              return (
                <article
                  key={b.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <AirlineEmblem code={b.outboundAirlineCode} />
                    <div>
                      <p className="font-mono text-xs text-[#2586C7]">{b.bookingReference} · {b.status}</p>
                      <h3 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
                        {b.origin} → {b.destination} ({b.outboundFlightNumber})
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {b.departureDate} · {b.cabinClass} · {b.numberOfTickets} ticket(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[#102C4E] tabular-nums">{formatPkr(b.totalAmountPkr)}</span>
                    <button
                      type="button"
                      onClick={() => exportTicketPdf(b, airline)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#102C4E] text-white hover:bg-[#0B1F38]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Ticket PDF
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {tab === 'payments' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#102C4E] text-white text-left">
                  <th className="py-3 px-5 font-medium">Reference</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Method</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Card Tax</th>
                  <th className="py-3 px-5 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#102C4E]">{b.bookingReference}</td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">{b.createdAt.slice(0, 10)}</td>
                    <td className="py-3 px-4 text-slate-600">{b.paymentMethod}</td>
                    <td className="py-3 px-4 font-medium text-[#102C4E]">{b.paymentStatus}</td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">{formatPkr(b.localCardTaxPkr)}</td>
                    <td className="py-3 px-5 text-right tabular-nums font-semibold text-[#102C4E]">{formatPkr(b.totalAmountPkr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile({ fullName, phone, nationality, documentNumber });
          }}
          className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4"
        >
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E]">
            Traveler Profile
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Mobile Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm tabular-nums"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Nationality</label>
              <input
                type="text"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">CNIC / Passport Number</label>
              <input
                type="text"
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-semibold hover:bg-[#0B1F38]"
          >
            Save Profile
          </button>
        </form>
      )}
    </div>
  );
};
