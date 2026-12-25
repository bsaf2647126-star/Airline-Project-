import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStepper } from '../components/BookingStepper';
import { BookingSummaryCard } from '../components/BookingSummaryCard';
import type { PassengerDetail } from '../types';

export const PassengerDetailsPage: React.FC = () => {
  const { state, draft, setPassengers } = useApp();
  const navigate = useNavigate();

  const expectedTypes: ('Adult' | 'Child')[] = [
    ...Array(draft.search.adults).fill('Adult'),
    ...Array(draft.search.children).fill('Child'),
  ];

  const buildInitial = (): PassengerDetail[] =>
    expectedTypes.map((pType, idx) => {
      const existing = draft.passengers[idx];
      return {
        id: existing?.id || `pax-${idx + 1}`,
        firstName: existing?.firstName || (idx === 0 && state.currentUser ? state.currentUser.fullName.split(' ')[0] : ''),
        lastName:
          existing?.lastName ||
          (idx === 0 && state.currentUser
            ? state.currentUser.fullName.split(' ').slice(1).join(' ')
            : ''),
        passengerType: pType,
        dateOfBirth: existing?.dateOfBirth || (pType === 'Child' ? '2019-05-15' : '1992-06-15'),
        gender: existing?.gender || 'Male',
        nationality: existing?.nationality || 'Pakistan',
        documentNumber: existing?.documentNumber || (idx === 0 && state.currentUser ? state.currentUser.documentNumber : ''),
        email: existing?.email || (idx === 0 && state.currentUser ? state.currentUser.email : ''),
        mobileNumber: existing?.mobileNumber || (idx === 0 && state.currentUser ? state.currentUser.phone : ''),
        outboundSeat: draft.outboundSeats[idx]?.seatNumber,
        returnSeat: draft.returnSeats[idx]?.seatNumber,
      };
    });

  const [forms, setForms] = useState<PassengerDetail[]>(buildInitial);
  const [errors, setErrors] = useState<string[]>([]);
  const [reviewing, setReviewing] = useState(false);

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

  const updateField = (idx: number, field: keyof PassengerDetail, value: string) => {
    setForms((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));
  };

  const validate = () => {
    const errs: string[] = [];
    forms.forEach((p, idx) => {
      if (!p.firstName.trim() || !p.lastName.trim()) {
        errs.push(`Passenger ${idx + 1}: First and last name are required.`);
      }
      if (!p.dateOfBirth) {
        errs.push(`Passenger ${idx + 1}: Date of birth is required.`);
      }
      if (!p.documentNumber.trim() || p.documentNumber.trim().length < 5) {
        errs.push(`Passenger ${idx + 1}: Enter a valid CNIC or Passport number.`);
      }
      if (idx === 0) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) {
          errs.push('Primary passenger: Enter a valid email address for ticket delivery.');
        }
        if (p.mobileNumber.trim().length < 8) {
          errs.push('Primary passenger: Enter a valid mobile phone number.');
        }
      }
    });
    setErrors(errs);
    return errs.length === 0;
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setPassengers(
      forms.map((p, idx) => ({
        ...p,
        outboundSeat: draft.outboundSeats[idx]?.seatNumber,
        returnSeat: draft.returnSeats[idx]?.seatNumber,
      }))
    );
    setReviewing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <BookingStepper currentStep={4} />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold text-[#102C4E] mb-2">
            Passenger Details
          </h1>
          <p className="text-sm text-slate-500 mb-6">
            Enter names exactly as printed on each traveler’s CNIC or passport.
          </p>

          {errors.length > 0 && (
            <div className="mb-6 bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-1">
              {errors.map((err, i) => (
                <p key={i} className="text-sm text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {err}
                </p>
              ))}
            </div>
          )}

          {reviewing ? (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-4">
                  Review Passenger Manifest
                </h2>
                <div className="divide-y divide-slate-100">
                  {forms.map((p, idx) => (
                    <div key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div>
                        <p className="font-semibold text-[#102C4E]">
                          {idx + 1}. {p.firstName} {p.lastName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.passengerType} · {p.gender} · DOB {p.dateOfBirth} · {p.nationality}
                        </p>
                        <p className="text-xs font-mono text-slate-500 mt-0.5">
                          Doc: {p.documentNumber}
                          {draft.outboundSeats[idx]?.seatNumber
                            ? ` · Outbound Seat ${draft.outboundSeats[idx].seatNumber}`
                            : ''}
                          {draft.returnSeats[idx]?.seatNumber
                            ? ` · Return Seat ${draft.returnSeats[idx].seatNumber}`
                            : ''}
                        </p>
                      </div>
                      {idx === 0 && (
                        <div className="text-xs text-slate-500 sm:text-right">
                          <p>{p.email}</p>
                          <p className="tabular-nums">{p.mobileNumber}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReviewing(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102C4E] border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/payment')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#102C4E] hover:bg-[#0B1F38] rounded-lg"
                >
                  Continue to Payment
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReview} className="space-y-6">
              {forms.map((pax, idx) => (
                <section key={pax.id} className="bg-white rounded-2xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                    <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
                      Passenger {idx + 1} · {pax.passengerType}
                    </h2>
                    {draft.outboundSeats[idx]?.seatNumber && (
                      <span className="text-xs font-mono text-[#2586C7]">
                        Seat {draft.outboundSeats[idx].seatNumber}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">First Name *</label>
                      <input
                        type="text"
                        required
                        value={pax.firstName}
                        onChange={(e) => updateField(idx, 'firstName', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={pax.lastName}
                        onChange={(e) => updateField(idx, 'lastName', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2586C7]/40"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={pax.dateOfBirth}
                        onChange={(e) => updateField(idx, 'dateOfBirth', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Gender *</label>
                      <select
                        value={pax.gender}
                        onChange={(e) => updateField(idx, 'gender', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">Nationality *</label>
                      <input
                        type="text"
                        required
                        value={pax.nationality}
                        onChange={(e) => updateField(idx, 'nationality', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        CNIC or Passport Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. AK9842103 or 42101-1234567-1"
                        value={pax.documentNumber}
                        onChange={(e) => updateField(idx, 'documentNumber', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Email Address {idx === 0 ? '*' : '(optional)'}
                      </label>
                      <input
                        type="email"
                        required={idx === 0}
                        placeholder="traveler@example.pk"
                        value={pax.email}
                        onChange={(e) => updateField(idx, 'email', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1.5">
                        Mobile Number {idx === 0 ? '*' : '(optional)'}
                      </label>
                      <input
                        type="tel"
                        required={idx === 0}
                        placeholder="+92 300 1234567"
                        value={pax.mobileNumber}
                        onChange={(e) => updateField(idx, 'mobileNumber', e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                </section>
              ))}

              <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => navigate('/seats')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#102C4E] border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Seats
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#102C4E] hover:bg-[#0B1F38] rounded-lg"
                >
                  Review Passengers
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="lg:col-span-4">
          <BookingSummaryCard />
        </div>
      </div>
    </div>
  );
};
