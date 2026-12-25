import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { BookingSummaryCard } from '../components/BookingSummaryCard';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr, getBaggageOptionsForAirline } from '../utils/pricing';

export const FareSelectionPage: React.FC = () => {
  const { draft, setRefundability, setBaggage, getAirline } = useApp();
  const navigate = useNavigate();

  if (!draft.outboundFlight) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-3">
          Select a flight first
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Choose your preferred outbound flight to configure refundability and baggage options.
        </p>
        <Link
          to="/flights"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-medium"
        >
          Browse Flights
        </Link>
      </div>
    );
  }

  const airline = getAirline(draft.outboundFlight.airlineCode);
  if (!airline) return null;

  const baggageOptions = getBaggageOptionsForAirline(airline, draft.search.cabinClass);
  const includedBaggage = baggageOptions[1];

  // Ensure draft baggage matches selected airline pricing when arriving fresh
  const isBaggageSynced = baggageOptions.some(
    (opt) => opt.label === draft.baggage.label && opt.pricePerPassengerPkr === draft.baggage.pricePerPassengerPkr
  );

  const handleContinue = () => {
    if (!isBaggageSynced) {
      setBaggage(includedBaggage);
    }
    navigate('/seats');
  };

  return (
    <div>
      <BookingStepper currentStep={2} />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center gap-4">
            <AirlineEmblem code={airline.code} size="lg" />
            <div>
              <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E]">
                Configure Fare &amp; Baggage
              </h1>
              <p className="text-sm text-slate-500">
                {airline.name} · {draft.outboundFlight.flightNumber} ({draft.search.cabinClass})
              </p>
            </div>
          </div>

          {/* 1. Refundability Selection */}
          <section>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-4">
              1. Ticket Refundability
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRefundability('non-refundable')}
                className={`text-left rounded-2xl border p-5 transition-all ${
                  draft.refundability === 'non-refundable'
                    ? 'border-[#2586C7] bg-[#E7F0F9]/40 ring-2 ring-[#2586C7]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
                    Non-Refundable Fare
                  </span>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">Base Fare</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {airline.nonRefundableCancelNote}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  Date change fee: {formatPkr(airline.changeFeePkr)} + fare difference
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRefundability('refundable')}
                className={`text-left rounded-2xl border p-5 transition-all ${
                  draft.refundability === 'refundable'
                    ? 'border-[#2586C7] bg-[#E7F0F9]/40 ring-2 ring-[#2586C7]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
                    Refundable Fare
                  </span>
                  <span className="text-xs font-semibold text-[#2586C7] tabular-nums">
                    + {formatPkr(airline.refundableSurchargePkr)} / pax
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {airline.refundPolicySummary}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  Cancellation fee: {formatPkr(airline.refundableCancelFeePkr)} prior to departure
                </p>
              </button>
            </div>
          </section>

          {/* 2. Baggage Selection */}
          <section>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-4">
              2. Baggage Allowance ({airline.shortName})
            </h2>
            <div className="space-y-3">
              {baggageOptions.map((option) => {
                const selected =
                  draft.baggage.label === option.label ||
                  (!isBaggageSynced && option.type === 'included');
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setBaggage(option)}
                    className={`w-full text-left flex items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                      selected
                        ? 'border-[#2586C7] bg-[#E7F0F9]/40 ring-2 ring-[#2586C7]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[#2586C7] border-[#2586C7] text-white'
                            : 'border-slate-300'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#102C4E]">{option.label}</p>
                        <p className="text-xs text-slate-500">
                          {option.type === 'additional'
                            ? 'Applied per passenger per flight leg'
                            : `Standard ${airline.shortName} ${draft.search.cabinClass} policy`}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#102C4E] tabular-nums shrink-0">
                      {option.pricePerPassengerPkr === 0
                        ? 'Included'
                        : `+ ${formatPkr(option.pricePerPassengerPkr)} / pax`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/flights')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102C4E] border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Flights
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#102C4E] hover:bg-[#0B1F38] rounded-lg"
            >
              Select Seats
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <BookingSummaryCard />
        </div>
      </div>
    </div>
  );
};
