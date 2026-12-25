import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, SlidersHorizontal, ArrowRight, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatDuration, formatPkr } from '../utils/pricing';
import type { CabinClass, Flight } from '../types';

export const FlightResultsPage: React.FC = () => {
  const { state, draft, updateSearch, setOutboundFlight, setReturnFlight, getAirline } = useApp();
  const navigate = useNavigate();
  const { search } = draft;

  const [selectingLeg, setSelectingLeg] = useState<'outbound' | 'return'>('outbound');
  const [filterAirline, setFilterAirline] = useState<string>(search.airlineCode || '');
  const [filterTime, setFilterTime] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');
  const [filterRefundable, setFilterRefundable] = useState<'all' | 'refundable'>('all');
  const [filterBaggage, setFilterBaggage] = useState<'all' | '25plus'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(800000);
  const [sortBy, setSortBy] = useState<'lowest' | 'highest' | 'shortest'>('lowest');

  const activeOrigin = selectingLeg === 'outbound' ? search.origin : search.destination;
  const activeDest = selectingLeg === 'outbound' ? search.destination : search.origin;

  const matchingFlights = useMemo(() => {
    let list = state.flights.filter(
      (f) => f.isActive && f.origin === activeOrigin && f.destination === activeDest
    );

    if (filterAirline) {
      list = list.filter((f) => f.airlineCode === filterAirline);
    }
    if (filterTime !== 'all') {
      list = list.filter((f) => {
        const hour = Number(f.departureTime.split(':')[0]);
        if (filterTime === 'morning') return hour >= 4 && hour < 12;
        if (filterTime === 'afternoon') return hour >= 12 && hour < 18;
        return hour >= 18 || hour < 4;
      });
    }
    if (filterRefundable === 'refundable') {
      list = list.filter((f) => f.isRefundableAvailable);
    }
    if (filterBaggage === '25plus') {
      list = list.filter((f) => {
        const air = getAirline(f.airlineCode);
        return air && air.checkedBaggageEconomyKg >= 25;
      });
    }
    list = list.filter((f) => f.baseFaresPkr[search.cabinClass] <= maxPrice);

    const sorted = [...list];
    if (sortBy === 'lowest') {
      sorted.sort((a, b) => a.baseFaresPkr[search.cabinClass] - b.baseFaresPkr[search.cabinClass]);
    } else if (sortBy === 'highest') {
      sorted.sort((a, b) => b.baseFaresPkr[search.cabinClass] - a.baseFaresPkr[search.cabinClass]);
    } else {
      sorted.sort((a, b) => a.durationMinutes - b.durationMinutes);
    }
    return sorted;
  }, [state.flights, activeOrigin, activeDest, filterAirline, filterTime, filterRefundable, filterBaggage, maxPrice, sortBy, search.cabinClass, getAirline]);

  const handleSelectFlight = (flight: Flight) => {
    if (selectingLeg === 'outbound') {
      setOutboundFlight(flight);
      if (search.tripType === 'round-trip') {
        const returnMatches = state.flights.some(
          (f) => f.isActive && f.origin === search.destination && f.destination === search.origin
        );
        if (returnMatches) {
          setSelectingLeg('return');
          setFilterAirline('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        // Fallback return mirroring outbound route if no dedicated reverse flight exists
        setReturnFlight(null);
      } else {
        setReturnFlight(null);
      }
      navigate('/fares');
    } else {
      setReturnFlight(flight);
      navigate('/fares');
    }
  };

  const resetFilters = () => {
    setFilterAirline('');
    setFilterTime('all');
    setFilterRefundable('all');
    setFilterBaggage('all');
    setMaxPrice(800000);
    updateSearch({ airlineCode: '' });
  };

  return (
    <div>
      <BookingStepper currentStep={1} />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Route & Leg Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-[#2586C7] mb-1">
              {search.tripType === 'round-trip'
                ? selectingLeg === 'outbound'
                  ? 'Step 1 of 2 — Select Outbound Flight'
                  : 'Step 2 of 2 — Select Return Flight'
                : 'Available Flights'}
            </p>
            <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E] flex items-center gap-3">
              <span>{activeOrigin}</span>
              <ArrowRight className="w-5 h-5 text-[#2586C7]" />
              <span>{activeDest}</span>
            </h1>
            <p className="text-sm text-slate-500 mt-1 tabular-nums">
              {selectingLeg === 'outbound' ? search.departureDate : search.returnDate} · {search.adults} Adult
              {search.adults > 1 ? 's' : ''}
              {search.children > 0 ? `, ${search.children} Child${search.children > 1 ? 'ren' : ''}` : ''} ·{' '}
              {search.cabinClass}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Change cabin class"
              value={search.cabinClass}
              onChange={(e) => updateSearch({ cabinClass: e.target.value as CabinClass })}
              className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E]"
            >
              <option value="Economy">Economy</option>
              <option value="Premium Economy">Premium Economy</option>
              <option value="Business">Business</option>
            </select>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#102C4E] hover:bg-slate-50"
            >
              Modify Search
            </button>
          </div>
        </div>

        {/* Outbound chosen summary banner when picking return leg */}
        {selectingLeg === 'return' && draft.outboundFlight && (
          <div className="mt-5 bg-[#E7F0F9] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[#102C4E]">
              Outbound selected: <strong>{draft.outboundFlight.flightNumber}</strong> ({draft.outboundFlight.origin} →{' '}
              {draft.outboundFlight.destination}) · {formatPkr(draft.outboundFlight.baseFaresPkr[search.cabinClass])} / adult
            </span>
            <button
              type="button"
              onClick={() => setSelectingLeg('outbound')}
              className="text-xs font-semibold text-[#2586C7] underline"
            >
              Change outbound
            </button>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#102C4E]">
                <SlidersHorizontal className="w-4 h-4 text-[#2586C7]" />
                Filters
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#2586C7] hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Airline</label>
              <select
                value={filterAirline}
                onChange={(e) => setFilterAirline(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-[#102C4E]"
              >
                <option value="">All 6 Airlines</option>
                {state.airlines.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                Max Base Fare ({formatPkr(maxPrice)})
              </label>
              <input
                type="range"
                min={20000}
                max={800000}
                step={10000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#2586C7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Departure Time</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { key: 'all', label: 'Any time' },
                    { key: 'morning', label: 'Morning' },
                    { key: 'afternoon', label: 'Afternoon' },
                    { key: 'evening', label: 'Evening' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilterTime(item.key)}
                    className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      filterTime === item.key
                        ? 'bg-[#102C4E] text-white border-[#102C4E]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Refundability</label>
              <select
                value={filterRefundable}
                onChange={(e) => setFilterRefundable(e.target.value as 'all' | 'refundable')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-[#102C4E]"
              >
                <option value="all">All Fares</option>
                <option value="refundable">Refundable Option Available</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Checked Baggage</label>
              <select
                value={filterBaggage}
                onChange={(e) => setFilterBaggage(e.target.value as 'all' | '25plus')}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-[#102C4E]"
              >
                <option value="all">Any allowance</option>
                <option value="25plus">25 kg+ Economy baggage</option>
              </select>
            </div>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600 tabular-nums">
                {matchingFlights.length} matching flight{matchingFlights.length === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500 text-xs">Sort by:</span>
                <select
                  aria-label="Sort flights"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'lowest' | 'highest' | 'shortest')}
                  className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E]"
                >
                  <option value="lowest">Lowest price</option>
                  <option value="highest">Highest price</option>
                  <option value="shortest">Shortest journey</option>
                </select>
              </div>
            </div>

            {matchingFlights.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Plane className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-2">
                  No matching flights found for {activeOrigin} → {activeDest}
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                  Try clearing your filters or switching to one of our active routes such as KHI → DXB, KHI → IST, LHE → DOH, or ISB → LHR.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 text-[#102C4E] hover:bg-slate-50"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSearch({ origin: 'KHI', destination: 'DXB', airlineCode: '' });
                      resetFilters();
                    }}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-[#2586C7] text-white hover:bg-[#1B6CA3]"
                  >
                    Show KHI → DXB Flights
                  </button>
                </div>
              </div>
            ) : (
              matchingFlights.map((flight) => {
                const airline = getAirline(flight.airlineCode);
                const nonRefundFare = flight.baseFaresPkr[search.cabinClass];
                const refundFare = nonRefundFare + (airline?.refundableSurchargePkr || 0);
                const checkedKg =
                  search.cabinClass === 'Business'
                    ? airline?.checkedBaggageBusinessKg
                    : search.cabinClass === 'Premium Economy'
                      ? airline?.checkedBaggagePremiumKg
                      : airline?.checkedBaggageEconomyKg;

                return (
                  <article
                    key={flight.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 hover:border-[#2586C7]/60 transition-colors"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      {/* Airline */}
                      <div className="md:col-span-3 flex items-center gap-3.5">
                        <AirlineEmblem code={flight.airlineCode} size="lg" />
                        <div className="min-w-0">
                          <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E] truncate">
                            {airline?.shortName || flight.airlineCode}
                          </h3>
                          <p className="text-xs font-mono text-slate-500">{flight.flightNumber}</p>
                          <p className="text-[11px] text-slate-400 truncate">{flight.aircraft}</p>
                        </div>
                      </div>

                      {/* Times & Route */}
                      <div className="md:col-span-5 flex items-center justify-between gap-4">
                        <div className="text-left">
                          <p className="font-[var(--font-display)] text-xl font-bold text-[#102C4E] tabular-nums">
                            {flight.departureTime}
                          </p>
                          <p className="text-xs font-mono text-slate-500">{flight.origin}</p>
                        </div>

                        <div className="flex-1 text-center px-2">
                          <p className="text-[11px] text-slate-500 tabular-nums mb-1">
                            {formatDuration(flight.durationMinutes)}
                          </p>
                          <div className="relative flex items-center">
                            <div className="h-px flex-1 bg-slate-300" />
                            <Plane className="w-3.5 h-3.5 text-[#2586C7] mx-1.5" />
                            <div className="h-px flex-1 bg-slate-300" />
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-[var(--font-display)] text-xl font-bold text-[#102C4E] tabular-nums">
                            {flight.arrivalTime}
                          </p>
                          <p className="text-xs font-mono text-slate-500">{flight.destination}</p>
                        </div>
                      </div>

                      {/* Price & Action */}
                      <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 md:border-l md:border-slate-100 md:pl-5">
                        <div className="md:text-right">
                          <p className="text-[11px] text-slate-400">
                            {search.cabinClass} · Non-refundable from
                          </p>
                          <p className="font-[var(--font-display)] text-xl font-bold text-[#102C4E] tabular-nums">
                            {formatPkr(nonRefundFare)}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            Refundable: {formatPkr(refundFare)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectFlight(flight)}
                          className="px-5 py-2.5 rounded-lg bg-[#2586C7] hover:bg-[#1B6CA3] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          Select Flight
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>Cabin: {airline?.cabinBaggageKg || 7} kg</span>
                      <span aria-hidden="true">·</span>
                      <span>Checked: {checkedKg || 20} kg included</span>
                      <span aria-hidden="true">·</span>
                      <span>{flight.availableSeats} seats left</span>
                      <span aria-hidden="true">·</span>
                      <span>Child fare: {Math.round(flight.childFareFactor * 100)}% of adult base</span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
