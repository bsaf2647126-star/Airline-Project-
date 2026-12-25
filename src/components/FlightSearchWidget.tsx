import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Search, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CabinClass } from '../types';

export const FlightSearchWidget: React.FC<{
  compact?: boolean;
  onSearched?: () => void;
}> = ({ compact = false, onSearched }) => {
  const { state, draft, updateSearch } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState<string>('');

  const { search } = draft;

  const swapAirports = () => {
    updateSearch({ origin: search.destination, destination: search.origin });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!search.origin || !search.destination) {
      setError('Please select both origin and destination airports.');
      return;
    }
    if (search.origin === search.destination) {
      setError('Origin and destination airports must be different.');
      return;
    }
    if (!search.departureDate) {
      setError('Please select a departure date.');
      return;
    }
    if (search.tripType === 'round-trip') {
      if (!search.returnDate) {
        setError('Please select a return date for round-trip flights.');
        return;
      }
      if (search.returnDate < search.departureDate) {
        setError('Return date cannot be earlier than the departure date.');
        return;
      }
    }
    if (search.adults < 1) {
      setError('At least one adult passenger is required.');
      return;
    }

    if (onSearched) onSearched();
    navigate('/flights');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-[0_18px_45px_-20px_rgba(16,44,78,0.18)] ${
        compact ? 'p-5' : 'p-6 sm:p-7'
      }`}
    >
      {/* Top row: Trip type segmented switch + Airline selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F5F8FC] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => updateSearch({ tripType: 'one-way' })}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              search.tripType === 'one-way'
                ? 'bg-[#102C4E] text-white shadow-sm'
                : 'text-[#263746] hover:text-[#102C4E]'
            }`}
          >
            One Way
          </button>
          <button
            type="button"
            onClick={() => updateSearch({ tripType: 'round-trip' })}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              search.tripType === 'round-trip'
                ? 'bg-[#102C4E] text-white shadow-sm'
                : 'text-[#263746] hover:text-[#102C4E]'
            }`}
          >
            Round Trip
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Airline preference</span>
          <span aria-hidden="true">·</span>
          <select
            aria-label="Preferred Airline"
            value={search.airlineCode}
            onChange={(e) => updateSearch({ airlineCode: e.target.value })}
            className="text-sm font-medium text-[#102C4E] bg-[#F5F8FC] border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40"
          >
            <option value="">All 6 Airlines</option>
            {state.airlines.map((airline) => (
              <option key={airline.code} value={airline.code}>
                {airline.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main inputs */}
      <div className="pt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        {/* Origin */}
        <div className="lg:col-span-3">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Origin Airport</label>
          <select
            value={search.origin}
            onChange={(e) => updateSearch({ origin: e.target.value })}
            className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E] focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40 focus:border-[#2586C7]"
          >
            {state.airports.map((ap) => (
              <option key={ap.code} value={ap.code}>
                {ap.city} ({ap.code}) — {ap.country}
              </option>
            ))}
          </select>
        </div>

        {/* Swap + Destination */}
        <div className="lg:col-span-3 flex items-end gap-2">
          <button
            type="button"
            onClick={swapAirports}
            title="Swap origin and destination"
            aria-label="Swap origin and destination"
            className="hidden sm:inline-flex items-center justify-center h-11 w-10 shrink-0 rounded-lg border border-slate-200 text-[#2586C7] hover:bg-[#E7F0F9] transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Destination Airport</label>
            <select
              value={search.destination}
              onChange={(e) => updateSearch({ destination: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E] focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40 focus:border-[#2586C7]"
            >
              {state.airports.map((ap) => (
                <option key={ap.code} value={ap.code}>
                  {ap.city} ({ap.code}) — {ap.country}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Departure Date */}
        <div className={search.tripType === 'round-trip' ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Departure Date</label>
          <input
            type="date"
            value={search.departureDate}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => updateSearch({ departureDate: e.target.value })}
            className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-sm text-[#102C4E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40 focus:border-[#2586C7]"
          />
        </div>

        {/* Return Date */}
        {search.tripType === 'round-trip' && (
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Return Date</label>
            <input
              type="date"
              value={search.returnDate}
              min={search.departureDate || new Date().toISOString().slice(0, 10)}
              onChange={(e) => updateSearch({ returnDate: e.target.value })}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-sm text-[#102C4E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40 focus:border-[#2586C7]"
            />
          </div>
        )}

        {/* Cabin Class */}
        <div className={search.tripType === 'round-trip' ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Cabin Class</label>
          <select
            value={search.cabinClass}
            onChange={(e) => updateSearch({ cabinClass: e.target.value as CabinClass })}
            className="w-full h-11 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E] focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40 focus:border-[#2586C7]"
          >
            <option value="Economy">Economy</option>
            <option value="Premium Economy">Premium Economy</option>
            <option value="Business">Business</option>
          </select>
        </div>
      </div>

      {/* Bottom row: Passengers + Search button */}
      <div className="pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Adult Passengers</label>
            <select
              aria-label="Adult Passengers"
              value={search.adults}
              onChange={(e) => updateSearch({ adults: Number(e.target.value) })}
              className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E] tabular-nums"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Adult' : 'Adults'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Child Passengers (2–11 yrs)</label>
            <select
              aria-label="Child Passengers"
              value={search.children}
              onChange={(e) => updateSearch({ children: Number(e.target.value) })}
              className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#102C4E] tabular-nums"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Child' : 'Children'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 h-11 px-7 rounded-lg bg-[#2586C7] hover:bg-[#1B6CA3] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Search className="w-4 h-4" />
          Search Flights
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </form>
  );
};
