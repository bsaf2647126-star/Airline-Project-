import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';

export const AirlinesPage: React.FC = () => {
  const { state, updateSearch } = useApp();
  const navigate = useNavigate();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Partner Carriers</p>
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-3">
          Six Supported Airlines
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          We partner exclusively with six trusted carriers operating across Pakistan, the Gulf, Europe, and North America. Ticket fares vary dynamically by route, flight number, cabin class, and passenger type.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.airlines.map((airline) => {
          const airlineFlights = state.flights.filter((f) => f.airlineCode === airline.code && f.isActive);
          const uniqueDestinations = Array.from(new Set(airlineFlights.map((f) => f.destination)));
          return (
            <article
              key={airline.code}
              className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-6 hover:border-[#2586C7]/60 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <AirlineEmblem code={airline.code} size="lg" />
                  <span className="text-xs font-mono text-slate-400">
                    {airline.code} · Hub {airline.hubAirport}
                  </span>
                </div>
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-2">
                  {airline.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {airline.description}
                </p>
                <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Country</span>
                    <span className="font-medium text-[#102C4E]">{airline.country}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Active Flights</span>
                    <span className="font-medium text-[#102C4E] tabular-nums">{airlineFlights.length}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Destinations</span>
                    <span className="font-medium text-[#102C4E]">
                      {uniqueDestinations.join(', ') || 'Configured by admin'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Cabin Baggage</span>
                    <span className="font-medium text-[#102C4E] tabular-nums">{airline.cabinBaggageKg} kg</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Economy Checked</span>
                    <span className="font-medium text-[#102C4E] tabular-nums">{airline.checkedBaggageEconomyKg} kg</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateSearch({ airlineCode: airline.code });
                  navigate('/flights');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#102C4E] hover:bg-[#0B1F38] text-white text-sm font-medium transition-colors"
              >
                View Flights
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
};
