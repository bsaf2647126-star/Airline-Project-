import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Plane, ShieldCheck, Luggage, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE_URL } from '../data/seedData';
import { FlightSearchWidget } from '../components/FlightSearchWidget';
import { AirlineEmblem } from '../components/AirlineMark';

export const HomePage: React.FC = () => {
  const { state, updateSearch } = useApp();
  const navigate = useNavigate();

  const featuredDestinations = state.airports.filter((a) =>
    ['DXB', 'IST', 'DOH', 'LHR'].includes(a.code)
  );

  const handleSelectDestination = (code: string) => {
    const origin = code === 'KHI' ? 'LHE' : 'KHI';
    updateSearch({ origin, destination: code, airlineCode: '' });
    navigate('/flights');
  };

  return (
    <div>
      {/* Split-Screen Cinematic Hero (55% Photo Left / 45% Sky Blue Right) */}
      <section className="relative bg-[#E6F0FA]">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] min-h-[540px] lg:min-h-[600px] items-stretch">
          {/* Left 55%: Commercial Aircraft Hangar Photography */}
          <div className="relative min-h-[320px] sm:min-h-[400px] lg:min-h-full overflow-hidden bg-[#102C4E]">
            <img
              src={HERO_IMAGE_URL}
              alt="Commercial passenger widebody aircraft inside a sunlit international airport hangar at golden hour"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#102C4E]/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#E6F0FA]/30"
              aria-hidden="true"
            />
          </div>

          {/* Right 45%: Soft Sky Blue Editorial Content Panel */}
          <div className="bg-gradient-to-br from-[#EAF2FB] via-[#DFEBF8] to-[#C8DEF3] flex items-center px-6 sm:px-10 lg:px-14 xl:px-16 py-12 lg:py-16">
            <div className="max-w-lg">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#2586C7] uppercase mb-4">
                Your Journey, Our Priority
              </p>
              <h1 className="font-[var(--font-display)] text-[clamp(2.25rem,3.6vw,3.5rem)] leading-[1.1] font-bold text-[#102C4E] tracking-tight mb-5">
                Beyond Borders. Beyond Expectations.
              </h1>
              <p className="text-base text-[#263746]/85 leading-relaxed mb-8">
                Discover a seamless way to compare and book international and domestic flights with trusted airline partners.
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#102C4E] hover:bg-[#0B1F38] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Book Your Flight
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/airlines"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#102C4E]/25 bg-white/75 hover:bg-white text-[#102C4E] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Explore Airlines
                </Link>
              </div>
              <p className="mt-8 text-xs text-[#263746]/65">
                Departing Karachi, Lahore, Islamabad, Peshawar &amp; Multan · Fares priced in PKR
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Prominent Flight Search Widget */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 lg:-mt-12 relative z-10">
        <FlightSearchWidget />
      </section>

      {/* Six Partner Airlines Strip */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">
              Six Partner Carriers
            </p>
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E] tracking-tight">
              Trusted International &amp; Domestic Airlines
            </h2>
          </div>
          <Link
            to="/airlines"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2586C7] hover:text-[#102C4E] transition-colors whitespace-nowrap"
          >
            View all airlines
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.airlines.map((airline) => {
            const routeCount = state.flights.filter((f) => f.airlineCode === airline.code).length;
            return (
              <button
                key={airline.code}
                type="button"
                onClick={() => {
                  updateSearch({ airlineCode: airline.code });
                  navigate('/flights');
                }}
                className="text-left group bg-white rounded-xl border border-slate-200/80 p-5 hover:border-[#2586C7]/50 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <AirlineEmblem code={airline.code} />
                  <span className="text-xs text-slate-400 tabular-nums">
                    {routeCount} active {routeCount === 1 ? 'flight' : 'flights'}
                  </span>
                </div>
                <h3 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] group-hover:text-[#2586C7] transition-colors mb-1">
                  {airline.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Hub {airline.hubAirport} · {airline.baggageSummary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="bg-white border-y border-slate-200/70 py-18">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">
                Popular Corridors
              </p>
              <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E] tracking-tight">
                Featured International Destinations
              </h2>
            </div>
            <Link
              to="/destinations"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2586C7] hover:text-[#102C4E] transition-colors whitespace-nowrap"
            >
              Explore destinations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDestinations.map((dest) => {
              const airlinesServing = Array.from(
                new Set(
                  state.flights
                    .filter((f) => f.destination === dest.code)
                    .map((f) => f.airlineCode)
                )
              );
              return (
                <article
                  key={dest.code}
                  className="group rounded-2xl overflow-hidden border border-slate-200/80 bg-[#F5F8FC] flex flex-col"
                >
                  <div className={`relative aspect-[4/3] overflow-hidden bg-gradient-to-br ${dest.accentGradient}`}>
                    {dest.imageUrl ? (
                      <img
                        src={dest.imageUrl}
                        alt={`${dest.city} skyline — ${dest.name}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/80">
                        <Plane className="w-10 h-10" />
                      </div>
                    )}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#102C4E]/75 via-[#102C4E]/15 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <p className="font-mono text-xs text-[#D6AE68]">{dest.code}</p>
                      <h3 className="font-[var(--font-display)] text-lg font-semibold leading-tight">
                        {dest.city}
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1 justify-between gap-4 bg-white">
                    <div>
                      <p className="text-xs text-slate-500 line-clamp-1">{dest.name}</p>
                      <p className="text-xs text-[#263746]/80 mt-1.5">
                        {airlinesServing.length > 0
                          ? `Served by ${airlinesServing.join(', ')}`
                          : dest.regionLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectDestination(dest.code)}
                      className="w-full py-2 text-xs font-semibold text-[#102C4E] border border-slate-200 rounded-lg hover:bg-[#102C4E] hover:text-white hover:border-[#102C4E] transition-colors"
                    >
                      Search Flights
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transparent Fare & Travel Standards */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">
              Transparent Booking Rules
            </p>
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E] tracking-tight mb-4">
              Clear PKR Pricing Before You Confirm
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Every fare quote calculates base ticket pricing, airline-specific baggage rules, refund flexibility, cabin seat selection, and applicable local payment taxes separately—with zero hidden checkout fees.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/baggage"
                className="text-sm font-medium text-[#102C4E] underline underline-offset-4 hover:text-[#2586C7]"
              >
                Baggage Allowances
              </Link>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <Link
                to="/policies"
                className="text-sm font-medium text-[#102C4E] underline underline-offset-4 hover:text-[#2586C7]"
              >
                Travel Policies
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <Luggage className="w-5 h-5 text-[#2586C7] mb-3" />
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E] mb-1.5">
                Airline-Specific Baggage
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose cabin-only, included checked weight, or pre-paid +10 kg and +20 kg options tailored per carrier.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <ShieldCheck className="w-5 h-5 text-[#D6AE68] mb-3" />
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E] mb-1.5">
                Refund Flexibility
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Compare refundable and non-refundable fare conditions side by side before reserving seats.
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <CreditCard className="w-5 h-5 text-[#102C4E] mb-3" />
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#102C4E] mb-1.5">
                {state.taxConfig.ratePercent}% Local Card Tax Rule
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Applied strictly to local credit and debit card payments. Bank transfer, mobile wallet, and cash remain exempt.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
