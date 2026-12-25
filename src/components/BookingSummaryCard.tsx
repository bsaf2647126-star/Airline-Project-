import React from 'react';
import { useApp } from '../context/AppContext';
import { calculateFareBreakdown, formatPkr } from '../utils/pricing';
import { AirlineEmblem } from './AirlineMark';

export const BookingSummaryCard: React.FC<{ showTaxNotice?: boolean }> = ({ showTaxNotice = true }) => {
  const { state, draft, getAirline } = useApp();
  const outboundAirline = draft.outboundFlight ? getAirline(draft.outboundFlight.airlineCode) : undefined;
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

  if (!draft.outboundFlight) {
    return null;
  }

  return (
    <aside className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24">
      <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] pb-4 border-b border-slate-100">
        Fare Summary
      </h2>

      {/* Outbound summary */}
      <div className="py-4 border-b border-slate-100 space-y-3">
        <div className="flex items-center gap-3">
          <AirlineEmblem code={draft.outboundFlight.airlineCode} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#102C4E] truncate">
              {draft.outboundFlight.origin} → {draft.outboundFlight.destination}
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {draft.outboundFlight.flightNumber} · {draft.search.departureDate}
            </p>
          </div>
        </div>

        {draft.returnFlight && (
          <div className="flex items-center gap-3 pt-1">
            <AirlineEmblem code={draft.returnFlight.airlineCode} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#102C4E] truncate">
                {draft.returnFlight.origin} → {draft.returnFlight.destination}
              </p>
              <p className="text-xs text-slate-500 tabular-nums">
                {draft.returnFlight.flightNumber} · {draft.search.returnDate}
              </p>
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500">
          {draft.search.cabinClass} · {draft.search.adults} Adult{draft.search.adults > 1 ? 's' : ''}
          {draft.search.children > 0
            ? ` · ${draft.search.children} Child${draft.search.children > 1 ? 'ren' : ''}`
            : ''}
        </p>
      </div>

      {/* Price line items */}
      <div className="py-4 space-y-2.5 text-sm border-b border-slate-100">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Outbound Base Fare</span>
          <span className="font-medium text-[#102C4E] tabular-nums">
            {formatPkr(
              breakdown.outboundBaseAdultPkr * draft.search.adults +
                breakdown.outboundBaseChildPkr * draft.search.children
            )}
          </span>
        </div>

        {draft.returnFlight && (
          <div className="flex justify-between gap-2">
            <span className="text-slate-600">Return Base Fare</span>
            <span className="font-medium text-[#102C4E] tabular-nums">
              {formatPkr(
                breakdown.returnBaseAdultPkr * draft.search.adults +
                  breakdown.returnBaseChildPkr * draft.search.children
              )}
            </span>
          </div>
        )}

        <div className="flex justify-between gap-2">
          <span className="text-slate-600">
            {draft.refundability === 'refundable' ? 'Refundable Fare Add-on' : 'Non-refundable Fare'}
          </span>
          <span className="font-medium text-[#102C4E] tabular-nums">
            {formatPkr(breakdown.refundableChargePkr)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Baggage Selection</span>
          <span className="font-medium text-[#102C4E] tabular-nums">
            {formatPkr(breakdown.baggageChargePkr)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Seat Charges</span>
          <span className="font-medium text-[#102C4E] tabular-nums">
            {formatPkr(breakdown.seatChargePkr)}
          </span>
        </div>
      </div>

      <div className="py-4 space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Eligible Subtotal</span>
          <span className="font-semibold text-[#102C4E] tabular-nums">
            {formatPkr(breakdown.eligibleSubtotalPkr)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-slate-600">
            Local Card Tax ({breakdown.taxApplies ? `${breakdown.taxRatePercent}%` : 'Exempt'})
          </span>
          <span
            className={`font-medium tabular-nums ${
              breakdown.taxApplies ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {formatPkr(breakdown.localCardTaxPkr)}
          </span>
        </div>

        <div className="pt-3 mt-2 border-t border-slate-200 flex justify-between items-baseline gap-2">
          <span className="font-[var(--font-display)] font-semibold text-[#102C4E]">Total Amount</span>
          <span className="font-[var(--font-display)] text-xl font-bold text-[#102C4E] tabular-nums">
            {formatPkr(breakdown.finalAmountPkr)}
          </span>
        </div>
      </div>

      {showTaxNotice && (
        <p className="text-xs text-slate-500 bg-[#F5F8FC] rounded-lg p-3 leading-relaxed">
          {breakdown.taxApplies
            ? `${state.taxConfig.ratePercent}% local Pakistani card tax applied for ${draft.paymentMethod}. Switch to Bank Transfer, Mobile Wallet, or Cash on Payment step to avoid card tax.`
            : `${draft.paymentMethod} is exempt from the ${state.taxConfig.ratePercent}% local card tax rule.`}
        </p>
      )}
    </aside>
  );
};
