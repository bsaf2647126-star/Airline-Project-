import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { BookingSummaryCard } from '../components/BookingSummaryCard';
import { formatPkr, generateSeatMap } from '../utils/pricing';

export const SeatSelectionPage: React.FC = () => {
  const { state, draft, setOutboundSeats, setReturnSeats, notify } = useApp();
  const navigate = useNavigate();
  const [activeLeg, setActiveLeg] = useState<'outbound' | 'return'>('outbound');

  if (!draft.outboundFlight) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-3">
          Select a flight first
        </h1>
        <Link to="/flights" className="inline-block px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-medium">
          Browse Flights
        </Link>
      </div>
    );
  }

  const totalPax = draft.search.adults + draft.search.children;
  const activeFlight = activeLeg === 'outbound' ? draft.outboundFlight : draft.returnFlight;
  const activeDate = activeLeg === 'outbound' ? draft.search.departureDate : draft.search.returnDate;
  const occupiedKey = activeFlight ? `${activeFlight.id}_${activeDate}` : '';
  const occupiedList = state.occupiedSeats[occupiedKey] || ['1A', '11C', '14F', '16B', '17D'];

  const selectedSeats = activeLeg === 'outbound' ? draft.outboundSeats : draft.returnSeats;
  const seatRows = generateSeatMap(draft.search.cabinClass);

  const toggleSeat = (seatNumber: string, category: 'Standard' | 'Premium' | 'Extra Legroom', chargePkr: number) => {
    if (occupiedList.includes(seatNumber)) {
      notify('This seat is already occupied. Please select an available seat.', 'error');
      return;
    }

    const exists = selectedSeats.some((s) => s.seatNumber === seatNumber);
    let next = [...selectedSeats];
    if (exists) {
      next = next.filter((s) => s.seatNumber !== seatNumber);
    } else {
      if (next.length >= totalPax) {
        next.shift();
      }
      next.push({ seatNumber, category, chargePkr });
    }

    if (activeLeg === 'outbound') {
      setOutboundSeats(next);
    } else {
      setReturnSeats(next);
    }
  };

  return (
    <div>
      <BookingStepper currentStep={3} />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E]">
                Choose Cabin Seats
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Select up to {totalPax} seat{totalPax > 1 ? 's' : ''} ({draft.search.cabinClass} Cabin). You may also skip paid seats to receive standard check-in assignment.
              </p>
            </div>

            {draft.returnFlight && (
              <div className="inline-flex p-1 bg-white border border-slate-200 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setActiveLeg('outbound')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    activeLeg === 'outbound' ? 'bg-[#102C4E] text-white' : 'text-slate-600'
                  }`}
                >
                  Outbound ({draft.outboundFlight.origin}-{draft.outboundFlight.destination})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLeg('return')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    activeLeg === 'return' ? 'bg-[#102C4E] text-white' : 'text-slate-600'
                  }`}
                >
                  Return ({draft.returnFlight.origin}-{draft.returnFlight.destination})
                </button>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="bg-white rounded-xl border border-slate-200 px-5 py-3.5 flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-slate-300 bg-white inline-block" /> Standard (Free)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-[#2586C7] bg-[#E7F0F9] inline-block" /> Premium
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded border border-[#D6AE68] bg-[#FCF4E3] inline-block" /> Extra Legroom
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-[#102C4E] inline-block" /> Selected
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-slate-200 inline-block" /> Occupied
            </span>
          </div>

          {/* Aircraft fuselage seat map */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
            <div className="max-w-md mx-auto">
              <div className="text-center pb-5 mb-5 border-b border-dashed border-slate-200">
                <p className="text-xs font-semibold tracking-wider text-slate-400">
                  FRONT OF CABIN · {activeFlight?.aircraft}
                </p>
                <p className="text-xs text-[#2586C7] mt-1 tabular-nums">
                  {selectedSeats.length} of {totalPax} selected:{' '}
                  {selectedSeats.length > 0
                    ? selectedSeats.map((s) => s.seatNumber).join(', ')
                    : 'None yet'}
                </p>
              </div>

              <div className="space-y-3">
                {seatRows.map((rowObj) => {
                  const midIndex = Math.ceil(rowObj.seats.length / 2);
                  const leftSeats = rowObj.seats.slice(0, midIndex);
                  const rightSeats = rowObj.seats.slice(midIndex);

                  return (
                    <div key={rowObj.row} className="flex items-center justify-center gap-4">
                      <div className="flex items-center gap-1.5">
                        {leftSeats.map((seat) => {
                          const isOccupied = occupiedList.includes(seat.seatNumber);
                          const isSelected = selectedSeats.some((s) => s.seatNumber === seat.seatNumber);
                          return (
                            <button
                              key={seat.seatNumber}
                              type="button"
                              disabled={isOccupied}
                              onClick={() => toggleSeat(seat.seatNumber, seat.category, seat.chargePkr)}
                              title={`${seat.seatNumber} · ${seat.category} · ${seat.chargePkr > 0 ? formatPkr(seat.chargePkr) : 'Free'}`}
                              className={`w-10 h-10 rounded-lg text-xs font-mono font-semibold border transition-all ${
                                isOccupied
                                  ? 'bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                    ? 'bg-[#102C4E] border-[#102C4E] text-white shadow-sm'
                                    : seat.category === 'Extra Legroom'
                                      ? 'bg-[#FCF4E3] border-[#D6AE68] text-[#7A5B22] hover:bg-[#F7E8C6]'
                                      : seat.category === 'Premium'
                                        ? 'bg-[#E7F0F9] border-[#2586C7]/60 text-[#102C4E] hover:bg-[#D4E6F6]'
                                        : 'bg-white border-slate-300 text-[#263746] hover:border-[#2586C7]'
                              }`}
                            >
                              {seat.seatNumber}
                            </button>
                          );
                        })}
                      </div>

                      <span className="w-6 text-center text-xs font-mono text-slate-400 tabular-nums">
                        {rowObj.row}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {rightSeats.map((seat) => {
                          const isOccupied = occupiedList.includes(seat.seatNumber);
                          const isSelected = selectedSeats.some((s) => s.seatNumber === seat.seatNumber);
                          return (
                            <button
                              key={seat.seatNumber}
                              type="button"
                              disabled={isOccupied}
                              onClick={() => toggleSeat(seat.seatNumber, seat.category, seat.chargePkr)}
                              title={`${seat.seatNumber} · ${seat.category} · ${seat.chargePkr > 0 ? formatPkr(seat.chargePkr) : 'Free'}`}
                              className={`w-10 h-10 rounded-lg text-xs font-mono font-semibold border transition-all ${
                                isOccupied
                                  ? 'bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                    ? 'bg-[#102C4E] border-[#102C4E] text-white shadow-sm'
                                    : seat.category === 'Extra Legroom'
                                      ? 'bg-[#FCF4E3] border-[#D6AE68] text-[#7A5B22] hover:bg-[#F7E8C6]'
                                      : seat.category === 'Premium'
                                        ? 'bg-[#E7F0F9] border-[#2586C7]/60 text-[#102C4E] hover:bg-[#D4E6F6]'
                                        : 'bg-white border-slate-300 text-[#263746] hover:border-[#2586C7]'
                              }`}
                            >
                              {seat.seatNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/fares')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102C4E] border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Fare
            </button>
            <button
              type="button"
              onClick={() => navigate('/passengers')}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#102C4E] hover:bg-[#0B1F38] rounded-lg"
            >
              Passenger Details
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
