import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, Printer, Mail, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { AirlineEmblem, BrandLogo } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';
import { exportTicketPdf } from '../utils/exports';

export const BookingConfirmationPage: React.FC = () => {
  const { draft, findBooking, getAirline, notify } = useApp();
  const [params] = useSearchParams();
  const ref = params.get('ref') || draft.lastBookingReference || '';
  const booking = ref ? findBooking(ref) : undefined;

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-3">
          No booking receipt found
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Look up your reservation by booking reference and passenger last name.
        </p>
        <Link to="/manage-booking" className="inline-block px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-medium">
          Manage Booking
        </Link>
      </div>
    );
  }

  const airline = getAirline(booking.outboundAirlineCode);
  const isConfirmed = booking.paymentStatus === 'Successful';

  return (
    <div>
      <div className="no-print">
        <BookingStepper currentStep={6} />
      </div>

      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="flex items-start gap-3">
            {isConfirmed ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-7 h-7 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E]">
                {isConfirmed ? 'Booking Confirmed' : 'Reservation Held — Payment Pending'}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {isConfirmed
                  ? 'Your electronic ticket receipt is ready for download or printing.'
                  : 'Complete payment settlement at an authorised counter to issue the final confirmed ticket.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportTicketPdf(booking, airline)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#102C4E] text-white hover:bg-[#0B1F38]"
            >
              <Download className="w-4 h-4" />
              Download PDF Ticket
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-[#102C4E] hover:bg-slate-50"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {/* Printable Ticket Card */}
        <article className="print-surface bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#102C4E] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <BrandLogo light />
              <p className="text-xs text-[#D6AE68] mt-2 tracking-wider">
                {isConfirmed ? 'ELECTRONIC TICKET RECEIPT' : 'RESERVATION HOLD SUMMARY'}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-white/65">Booking Reference (PNR)</p>
              <p className="font-mono text-2xl font-bold tracking-widest text-white">
                {booking.bookingReference}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Flight Details */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <AirlineEmblem code={booking.outboundAirlineCode} size="lg" />
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E]">
                    {airline?.name || booking.outboundAirlineCode}
                  </h2>
                  <p className="text-sm text-slate-600 tabular-nums">
                    {booking.outboundFlightNumber} · {booking.origin} → {booking.destination} · {booking.departureDate}
                  </p>
                  {booking.returnFlightNumber && (
                    <p className="text-sm text-slate-600 tabular-nums mt-0.5">
                      Return: {booking.returnFlightNumber} · {booking.destination} → {booking.origin} · {booking.returnDate}
                    </p>
                  )}
                </div>
              </div>
              <div className="sm:text-right text-xs text-slate-500 space-y-1">
                <p>Cabin: <strong className="text-[#102C4E]">{booking.cabinClass}</strong></p>
                <p>Fare: <strong className="text-[#102C4E] capitalize">{booking.refundability}</strong></p>
                <p>Status: <strong className="text-[#102C4E]">{booking.status}</strong></p>
              </div>
            </div>

            {/* Passengers */}
            <div>
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E] mb-3">
                Passenger &amp; Seat Assignment
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                      <th className="py-2 pr-4 font-medium">Passenger</th>
                      <th className="py-2 pr-4 font-medium">Type</th>
                      <th className="py-2 pr-4 font-medium">CNIC / Passport</th>
                      <th className="py-2 pr-4 font-medium">Outbound Seat</th>
                      {booking.tripType === 'round-trip' && (
                        <th className="py-2 font-medium">Return Seat</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {booking.passengers.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pr-4 font-medium text-[#102C4E]">
                          {p.firstName} {p.lastName}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-600">{p.passengerType}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{p.documentNumber}</td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-[#2586C7]">
                          {p.outboundSeat || 'Check-in'}
                        </td>
                        {booking.tripType === 'round-trip' && (
                          <td className="py-2.5 font-mono text-xs text-[#2586C7]">
                            {p.returnSeat || 'Check-in'}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fare Breakdown */}
            <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-xs text-slate-600 space-y-1.5">
                <p><span className="text-slate-400">Baggage:</span> {booking.baggageLabel}</p>
                <p><span className="text-slate-400">Booking Channel:</span> {booking.bookingChannel}</p>
                <p>
                  <span className="text-slate-400">Payment Method:</span> {booking.paymentMethod}
                  {booking.cardLast4 ? ` (•••• ${booking.cardLast4})` : ''}
                </p>
                <p><span className="text-slate-400">Payment Status:</span> {booking.paymentStatus}</p>
                {booking.gatewayReference && (
                  <p className="font-mono"><span className="font-sans text-slate-400">Gateway Ref:</span> {booking.gatewayReference}</p>
                )}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Base Fare</span><span className="tabular-nums">{formatPkr(booking.baseFareTotalPkr)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Refundability Add-on</span><span className="tabular-nums">{formatPkr(booking.refundableChargePkr)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Baggage &amp; Seats</span><span className="tabular-nums">{formatPkr(booking.baggageChargePkr + booking.seatChargePkr)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Eligible Subtotal</span><span className="tabular-nums font-medium">{formatPkr(booking.eligibleSubtotalPkr)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Local Card Tax</span><span className="tabular-nums">{formatPkr(booking.localCardTaxPkr)}</span></div>
                <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-[#102C4E]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatPkr(booking.totalAmountPkr)}</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() =>
              notify(`Confirmation email queued for ${booking.contactEmail} (demo mode).`, 'success')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-[#102C4E] hover:bg-slate-50"
          >
            <Mail className="w-4 h-4" />
            Send Email Confirmation
          </button>

          <Link
            to="/manage-booking"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#2586C7] text-white hover:bg-[#1B6CA3]"
          >
            Manage Booking
          </Link>
        </div>
      </div>
    </div>
  );
};
