import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FlightSearchWidget } from '../components/FlightSearchWidget';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';

export const BookFlightsPage: React.FC = () => {
  const { state, updateSearch, getAirline } = useApp();
  const navigate = useNavigate();

  const popularRoutes = [
    { origin: 'KHI', destination: 'DXB', label: 'Karachi → Dubai' },
    { origin: 'KHI', destination: 'IST', label: 'Karachi → Istanbul' },
    { origin: 'LHE', destination: 'DOH', label: 'Lahore → Doha' },
    { origin: 'ISB', destination: 'LHR', label: 'Islamabad → London' },
    { origin: 'ISB', destination: 'AUH', label: 'Islamabad → Abu Dhabi' },
    { origin: 'KHI', destination: 'JED', label: 'Karachi → Jeddah' },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Flight Search</p>
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-3">
          Book International &amp; Domestic Flights
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Search schedules across Turkish Airlines, Airblue, Qatar Airways, Emirates, Etihad Airways, and Pakistan International Airlines. All base fares are calculated per route, cabin class, and passenger type.
        </p>
      </div>

      <FlightSearchWidget />

      <div className="mt-14">
        <h2 className="font-[var(--font-display)] text-xl font-semibold text-[#102C4E] mb-5">
          Frequently Booked Corridors
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularRoutes.map((route) => {
            const flightsOnRoute = state.flights.filter(
              (f) => f.origin === route.origin && f.destination === route.destination && f.isActive
            );
            const lowest = flightsOnRoute.length
              ? Math.min(...flightsOnRoute.map((f) => f.baseFaresPkr.Economy))
              : null;
            const firstAirline = flightsOnRoute[0] ? getAirline(flightsOnRoute[0].airlineCode) : undefined;
            return (
              <button
                key={`${route.origin}-${route.destination}`}
                type="button"
                onClick={() => {
                  updateSearch({ origin: route.origin, destination: route.destination, airlineCode: '' });
                  navigate('/flights');
                }}
                className="flex items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-[#2586C7] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {firstAirline && <AirlineEmblem code={firstAirline.code} size="sm" />}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#102C4E] truncate">{route.label}</p>
                    <p className="text-xs text-slate-500">
                      {flightsOnRoute.length} option{flightsOnRoute.length === 1 ? '' : 's'} configured
                    </p>
                  </div>
                </div>
                {lowest !== null && (
                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-slate-400">From</p>
                    <p className="text-sm font-semibold text-[#102C4E] tabular-nums">{formatPkr(lowest)}</p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
