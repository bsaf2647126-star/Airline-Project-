import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DestinationsPage: React.FC = () => {
  const { state, updateSearch, getAirline } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'international' | 'domestic'>('all');

  const activeDestinations = state.airports.filter((airport) => {
    const hasFlights = state.flights.some((f) => f.destination === airport.code && f.isActive);
    if (!hasFlights) return false;
    if (filter === 'international') return !airport.isDomestic;
    if (filter === 'domestic') return airport.isDomestic;
    return true;
  });

  const handleSearchTo = (code: string) => {
    const defaultOrigin = code === 'KHI' ? 'LHE' : 'KHI';
    const sampleFlight = state.flights.find((f) => f.destination === code && f.isActive);
    updateSearch({
      origin: sampleFlight ? sampleFlight.origin : defaultOrigin,
      destination: code,
      airlineCode: '',
    });
    navigate('/flights');
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Network Coverage</p>
          <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-3">
            Destinations We Serve
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every destination shown below is backed by active flight schedules configured in the platform dataset. Select any city to pre-fill your flight search.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit">
          {(['all', 'international', 'domestic'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors whitespace-nowrap ${
                filter === tab ? 'bg-[#102C4E] text-white' : 'text-slate-600 hover:text-[#102C4E]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeDestinations.map((airport) => {
          const matchingFlights = state.flights.filter((f) => f.destination === airport.code && f.isActive);
          const airlineCodes = Array.from(new Set(matchingFlights.map((f) => f.airlineCode)));
          const airlineNames = airlineCodes.map((code) => getAirline(code)?.shortName || code);
          const origins = Array.from(new Set(matchingFlights.map((f) => f.origin)));

          return (
            <article
              key={airport.code}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col group"
            >
              <div className={`relative aspect-[4/3] overflow-hidden bg-gradient-to-br ${airport.accentGradient}`}>
                {airport.imageUrl ? (
                  <img
                    src={airport.imageUrl}
                    alt={`${airport.city} — ${airport.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                    <Plane className="w-9 h-9 text-[#D6AE68] mb-3" />
                    <span className="font-[var(--font-display)] text-4xl font-bold tracking-widest opacity-90">
                      {airport.code}
                    </span>
                    <span className="text-xs text-white/75 mt-1">{airport.regionLabel}</span>
                  </div>
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#102C4E]/80 via-[#102C4E]/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <p className="font-mono text-xs text-[#D6AE68]">
                    {airport.code} · {airport.isDomestic ? 'Domestic' : 'International'}
                  </p>
                  <h2 className="font-[var(--font-display)] text-xl font-semibold">{airport.city}</h2>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2 text-xs text-slate-600">
                  <p className="text-sm font-medium text-[#102C4E]">{airport.name}</p>
                  <p>{airport.country}</p>
                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    <p>
                      <span className="text-slate-400">Operating airlines: </span>
                      <span className="font-medium text-[#263746]">{airlineNames.join(', ')}</span>
                    </p>
                    <p>
                      <span className="text-slate-400">Departing from: </span>
                      <span className="font-medium text-[#263746]">{origins.join(', ')}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSearchTo(airport.code)}
                  className="w-full py-2.5 text-sm font-medium rounded-lg bg-[#2586C7] hover:bg-[#1B6CA3] text-white transition-colors"
                >
                  Search Flights
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
