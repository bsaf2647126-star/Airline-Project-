import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Landmark, Smartphone, Banknote, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { BookingSummaryCard } from '../components/BookingSummaryCard';
import { calculateFareBreakdown, formatPkr } from '../utils/pricing';
import type { BookingRecord, PaymentMethod } from '../types';

const METHODS: { id: PaymentMethod; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'Credit Card', label: 'Credit Card', desc: 'Visa / Mastercard issued in Pakistan', icon: <CreditCard className="w-5 h-5" /> },
  { id: 'Debit Card', label: 'Debit Card', desc: 'Local Pakistani bank debit cards', icon: <CreditCard className="w-5 h-5" /> },
  { id: 'Bank Transfer', label: 'Bank Transfer', desc: 'IBFT / Raast transfer (Tax exempt)', icon: <Landmark className="w-5 h-5" /> },
  { id: 'Mobile Wallet', label: 'Mobile Wallet', desc: 'JazzCash / Easypaisa (Tax exempt)', icon: <Smartphone className="w-5 h-5" /> },
  { id: 'Cash', label: 'Cash at Counter', desc: 'Hold booking & settle at office (Tax exempt)', icon: <Banknote className="w-5 h-5" /> },
];

export const PaymentPage: React.FC = () => {
  const { state, draft, setPaymentMethod, completeBooking, getAirline, notify } = useApp();
  const navigate = useNavigate();

  const [cardHolder, setCardHolder] = useState('');
  const [cardLast4Input, setCardLast4Input] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [walletMobile, setWalletMobile] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  if (!draft.outboundFlight || draft.passengers.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-3">
          Booking details incomplete
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Please complete flight selection and passenger details before payment.
        </p>
        <Link to="/book" className="inline-block px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-medium">
          Start Search
        </Link>
      </div>
    );
  }

  const outboundAirline = getAirline(draft.outboundFlight.airlineCode);
  const returnAirline = draft.returnFlight ? getAirline(draft.returnFlight.airlineCode) : undefined;
  const breakdown = calculateFareBreakdown({
    outboundFlight: draft.outboundFlight,
    returnFlight: draft.returnFlight,
    outboundAirline,
    returnAirline,
    cabinClass: draft.search.cabinClass,
    adults: draft.search.adults,
    children: draft.search.children,
    refundability: draft.refundability,
    baggage: draft.baggage,
    outboundSeats: draft.outboundSeats,
    returnSeats: draft.returnSeats,
    paymentMethod: draft.paymentMethod,
    taxConfig: state.taxConfig,
  });

  const isCard = draft.paymentMethod === 'Credit Card' || draft.paymentMethod === 'Debit Card';

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isCard) {
      if (!cardHolder.trim()) {
        setError('Please enter the cardholder name.');
        return;
      }
      if (!/^\d{4}$/.test(cardLast4Input.trim())) {
        setError('For security in demo mode, enter only the last 4 digits of your card (never full PAN or CVV).');
        return;
      }
    }
    if (draft.paymentMethod === 'Bank Transfer' && transferRef.trim().length < 5) {
      setError('Enter your bank transfer / Raast reference code.');
      return;
    }
    if (draft.paymentMethod === 'Mobile Wallet' && walletMobile.trim().length < 10) {
      setError('Enter a valid JazzCash / Easypaisa mobile account number.');
      return;
    }

    setProcessing(true);

    window.setTimeout(() => {
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      const pnr = `MS${randomHex}`;
      const primaryPax = draft.passengers[0];

      const record: BookingRecord = {
        id: `bk-${Date.now()}`,
        bookingReference: pnr,
        userId: state.currentUser?.id,
        tripType: draft.returnFlight ? 'round-trip' : 'one-way',
        outboundFlightId: draft.outboundFlight!.id,
        outboundFlightNumber: draft.outboundFlight!.flightNumber,
        outboundAirlineCode: draft.outboundFlight!.airlineCode,
        origin: draft.outboundFlight!.origin,
        destination: draft.outboundFlight!.destination,
        departureDate: draft.search.departureDate,
        returnFlightId: draft.returnFlight?.id,
        returnFlightNumber: draft.returnFlight?.flightNumber,
        returnAirlineCode: draft.returnFlight?.airlineCode,
        returnDate: draft.returnFlight ? draft.search.returnDate : undefined,
        cabinClass: draft.search.cabinClass,
        refundability: draft.refundability,
        baggageLabel: draft.baggage.label,
        bookingChannel: 'Website',
        paymentMethod: draft.paymentMethod,
        paymentStatus: draft.paymentMethod === 'Cash' ? 'Pending' : 'Successful',
        status: draft.paymentMethod === 'Cash' ? 'Pending' : 'Confirmed',
        cardLast4: isCard ? cardLast4Input.trim() : undefined,
        gatewayReference: `PAY-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
        adults: draft.search.adults,
        children: draft.search.children,
        numberOfTickets: draft.search.adults + draft.search.children,
        baseFarePerTicketPkr: draft.outboundFlight!.baseFaresPkr[draft.search.cabinClass],
        baseFareTotalPkr: breakdown.baseFareTotalPkr,
        refundableChargePkr: breakdown.refundableChargePkr,
        baggageChargePkr: breakdown.baggageChargePkr,
        seatChargePkr: breakdown.seatChargePkr,
        eligibleSubtotalPkr: breakdown.eligibleSubtotalPkr,
        localCardTaxPkr: breakdown.localCardTaxPkr,
        totalAmountPkr: breakdown.finalAmountPkr,
        passengers: draft.passengers,
        contactEmail: primaryPax.email,
        contactPhone: primaryPax.mobileNumber,
        createdAt: new Date().toISOString(),
      };

      completeBooking(record);
      setProcessing(false);
      notify(`Booking ${pnr} created successfully.`, 'success');
      navigate(`/confirmation?ref=${pnr}`);
    }, 850);
  };

  return (
    <div>
      <BookingStepper currentStep={5} />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E]">
              Payment &amp; Checkout
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Demonstration checkout flow — raw card numbers and CVV codes are never requested or stored.
            </p>
          </div>

          <form onSubmit={handlePay} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {METHODS.map((m) => {
                const active = draft.paymentMethod === m.id;
                const incursTax = state.taxConfig.isActive && state.taxConfig.applicableMethods.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`text-left rounded-xl border p-4 transition-all ${
                      active
                        ? 'border-[#2586C7] bg-[#E7F0F9]/50 ring-2 ring-[#2586C7]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[#102C4E] mb-2">
                      {m.icon}
                      <span className={`text-[11px] font-semibold ${incursTax ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {incursTax ? `+${state.taxConfig.ratePercent}% tax` : 'No card tax'}
                      </span>
                    </div>
                    <p className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E]">{m.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Method-specific verification form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              {isCard && (
                <>
                  <div className="flex items-start gap-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>{state.taxConfig.ratePercent}% Local Card Tax Active:</strong> Eligible subtotal{' '}
                      <span className="tabular-nums">{formatPkr(breakdown.eligibleSubtotalPkr)}</span> ×{' '}
                      {state.taxConfig.ratePercent}% ={' '}
                      <strong className="tabular-nums">{formatPkr(breakdown.localCardTaxPkr)}</strong>. In production, card entry is tokenized via your configured payment gateway.
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Cardholder Name</label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Name on card"
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Demo Token — Last 4 Digits Only
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        required
                        value={cardLast4Input}
                        onChange={(e) => setCardLast4Input(e.target.value.replace(/\D/g, ''))}
                        placeholder="4821"
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>
                </>
              )}

              {draft.paymentMethod === 'Bank Transfer' && (
                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    Transfer <strong className="text-[#102C4E] tabular-nums">{formatPkr(breakdown.finalAmountPkr)}</strong> via IBFT / Raast to{' '}
                    <strong className="text-[#102C4E]">Meridian Sky Travel Services (PK42 HABB 0004 2188 0091 0201)</strong> and enter your transaction reference below.
                  </p>
                  <input
                    type="text"
                    required
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="IBFT / Raast Reference ID"
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
              )}

              {draft.paymentMethod === 'Mobile Wallet' && (
                <div className="space-y-3 text-sm text-slate-600">
                  <p>Enter your JazzCash or Easypaisa mobile account number to verify payment prompt (zero local card tax).</p>
                  <input
                    type="tel"
                    required
                    value={walletMobile}
                    onChange={(e) => setWalletMobile(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              )}

              {draft.paymentMethod === 'Cash' && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  Your seat reservation will be placed in <strong>Pending</strong> status for counter settlement at our Karachi, Lahore, or Islamabad desk. Payment status updates to Confirmed once received by an authorised agent. Zero local card tax applies.
                </p>
              )}

              {error && (
                <div className="flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => navigate('/passengers')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102C4E] border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Passengers
              </button>
              <button
                type="submit"
                disabled={processing}
                className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-[#2586C7] hover:bg-[#1B6CA3] rounded-lg disabled:opacity-60"
              >
                {processing
                  ? 'Verifying Payment...'
                  : `${draft.paymentMethod === 'Cash' ? 'Hold Reservation' : 'Pay'} ${formatPkr(breakdown.finalAmountPkr)}`}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-4">
          <BookingSummaryCard showTaxNotice={false} />
        </div>
      </div>
    </div>
  );
};
