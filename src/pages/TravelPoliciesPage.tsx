import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const TravelPoliciesPage: React.FC = () => {
  const { state } = useApp();

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Conditions of Carriage</p>
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-3">
          Travel Policies &amp; Fare Conditions
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          General policies below are maintained by Meridian Sky administrators. Where specific carrier tariffs differ, the selected airline’s actual fare rules always apply at ticketing and cancellation.
        </p>
      </div>

      <div className="space-y-4">
        {state.policies.map((policy, idx) => (
          <article key={policy.id} className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <p className="text-xs font-semibold text-[#2586C7]">
                {String(idx + 1).padStart(2, '0')}. {policy.category}
              </p>
              <span className="text-xs text-slate-400 tabular-nums">Updated {policy.updatedAt}</span>
            </div>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-2">
              {policy.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{policy.content}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 bg-[#E7F0F9] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
            Need to check refund eligibility on an existing ticket?
          </h3>
          <p className="text-sm text-[#263746]/80 mt-0.5">
            Enter your booking reference and last name in Manage Booking.
          </p>
        </div>
        <Link
          to="/manage-booking"
          className="px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-medium hover:bg-[#0B1F38] whitespace-nowrap shrink-0 text-center"
        >
          Manage Booking
        </Link>
      </div>
    </div>
  );
};
