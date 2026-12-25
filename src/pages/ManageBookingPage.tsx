import React, { useState } from 'react';
import { Search, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';
import { exportTicketPdf } from '../utils/exports';
import type { BookingRecord } from '../types';

export const ManageBookingPage: React.FC = () => {
  const { findBooking, requestCancellation, requestModification, getAirline } = useApp();
  const [reference, setReference] = useState('MS7K4P92');
  const [lastName, setLastName] = useState('Siddiqui');
  const [activeRef, setActiveRef] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [modNote, setModNote] = useState('');
  const [panel, setPanel] = useState<'none' | 'cancel' | 'modify' | 'refund'>('none');

  const booking: BookingRecord | undefined = activeRef ? findBooking(activeRef) : undefined;
  const airline = booking ? getAirline(booking.outboundAirlineCode) : undefined;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPanel('none');
    const found = findBooking(reference, lastName);
    if (!found) {
      setActiveRef(null);
      setError('No reservation matched that booking reference and passenger last name.');
      return;
    }
    setActiveRef(found.bookingReference);
  };

  const refundPenalty =
    booking && airline
      ? booking.refundability === 'refundable'
        ? airline.refundableCancelFeePkr
        : booking.eligibleSubtotalPkr
      : 0;
  const refundEstimate =
    booking && booking.refundability === 'refundable'
      ? Math.max(0, booking.eligibleSubtotalPkr - refundPenalty)
      : 0;

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Reservation Lookup</p>
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-2">
          Manage Booking
        </h1>
        <p className="text-sm text-slate-600">
          Retrieve an itinerary to inspect details, download PDF tickets, check refund eligibility, or request changes.
        </p>
      </div>

      <form onSubmit={handleLookup} className="bg-white rounded-2xl border border-slate-200 p-6 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Booking Reference (PNR)</label>
            <input
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
              placeholder="e.g. MS7K4P92"
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono uppercase"
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Passenger Last Name</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Siddiqui"
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#102C4E] hover:bg-[#0B1F38] text-white text-sm font-semibold"
            >
              <Search className="w-4 h-4" />
              Find Booking
            </button>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Sample lookup pre-filled: <span className="font-mono">MS7K4P92</span> / Siddiqui (also try <span className="font-mono">MS9Q8M51</span> / Raza).
        </p>

        {error && (
          <div className="mt-4 flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {booking && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="bg-[#102C4E] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AirlineEmblem code={booking.outboundAirlineCode} />
              <div>
                <p className="font-mono text-xs text-[#D6AE68]">{booking.bookingReference}</p>
                <h2 className="font-[var(--font-display)] text-lg font-semibold">
                  {booking.origin} → {booking.destination} ({booking.outboundFlightNumber})
                </h2>
              </div>
            </div>
            <div className="text-right text-xs">
              <p className="text-white/70">Booking Status</p>
              <p className="font-semibold text-white text-sm">{booking.status}</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm pb-5 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-400">Travel Date</p>
                <p className="font-medium text-[#102C4E] tabular-nums">{booking.departureDate}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Cabin &amp; Fare</p>
                <p className="font-medium text-[#102C4E] capitalize">{booking.cabinClass} · {booking.refundability}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Payment</p>
                <p className="font-medium text-[#102C4E]">{booking.paymentMethod} ({booking.paymentStatus})</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Amount</p>
                <p className="font-semibold text-[#102C4E] tabular-nums">{formatPkr(booking.totalAmountPkr)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => exportTicketPdf(booking, airline)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#102C4E] text-white hover:bg-[#0B1F38]"
              >
                <Download className="w-4 h-4" />
                Download Ticket
              </button>
              <button
                type="button"
                onClick={() => setPanel('refund')}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-[#102C4E] hover:bg-slate-50"
              >
                Check Refund Eligibility
              </button>
              <button
                type="button"
                onClick={() => setPanel('modify')}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-[#102C4E] hover:bg-slate-50"
              >
                Request Modification
              </button>
              <button
                type="button"
                onClick={() => setPanel('cancel')}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                Request Cancellation
              </button>
            </div>

            {panel === 'refund' && (
              <div className="bg-[#F5F8FC] rounded-xl p-5 border border-slate-200 text-sm space-y-2">
                <p className="font-semibold text-[#102C4E]">
                  Refund Eligibility — {airline?.shortName} ({booking.refundability})
                </p>
                {booking.refundability === 'refundable' ? (
                  <>
                    <p className="text-slate-600">
                      This booking is eligible for a voluntary refund before departure subject to the airline cancellation fee of{' '}
                      <strong className="tabular-nums">{formatPkr(refundPenalty)}</strong>.
                    </p>
                    <p className="text-emerald-700 font-semibold tabular-nums">
                      Estimated refundable balance (excluding card tax): {formatPkr(refundEstimate)}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-600">{airline?.nonRefundableCancelNote}</p>
                )}
              </div>
            )}

            {panel === 'modify' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!modNote.trim()) return;
                  requestModification(booking.bookingReference, modNote.trim());
                  setModNote('');
                  setPanel('none');
                }}
                className="bg-[#F5F8FC] rounded-xl p-5 border border-slate-200 space-y-3"
              >
                <p className="text-sm font-semibold text-[#102C4E]">Request Date or Itinerary Modification</p>
                <p className="text-xs text-slate-500">
                  Estimated {airline?.shortName} change fee: {formatPkr(airline?.changeFeePkr || 0)} plus any route fare difference.
                </p>
                <textarea
                  required
                  rows={3}
                  value={modNote}
                  onChange={(e) => setModNote(e.target.value)}
                  placeholder="Describe your preferred new travel dates or request..."
                  className="w-full p-3 rounded-lg border border-slate-200 bg-white text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#2586C7] text-white hover:bg-[#1B6CA3]"
                >
                  Submit Modification Request
                </button>
              </form>
            )}

            {panel === 'cancel' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cancelReason.trim()) return;
                  requestCancellation(booking.bookingReference, cancelReason.trim());
                  setCancelReason('');
                  setPanel('none');
                }}
                className="bg-rose-50/60 rounded-xl p-5 border border-rose-200 space-y-3"
              >
                <p className="text-sm font-semibold text-rose-800">Request Ticket Cancellation</p>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Reason for cancellation request..."
                  className="w-full p-3 rounded-lg border border-rose-200 bg-white text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-rose-700 text-white hover:bg-rose-800"
                >
                  Confirm Cancellation Request
                </button>
              </form>
            )}

            {booking.status === 'Cancellation Requested' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Cancellation request is logged and awaiting administrator review under airline fare rules.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
