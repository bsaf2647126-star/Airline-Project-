import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Flights' },
  { id: 2, label: 'Fare' },
  { id: 3, label: 'Seats' },
  { id: 4, label: 'Passengers' },
  { id: 5, label: 'Payment' },
  { id: 6, label: 'Ticket' },
];

export const BookingStepper: React.FC<{ currentStep: number }> = ({ currentStep }) => {
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 overflow-x-auto">
        <ol className="flex items-center justify-between min-w-[540px] gap-2">
          {STEPS.map((step, idx) => {
            const done = step.id < currentStep;
            const active = step.id === currentStep;
            return (
              <React.Fragment key={step.id}>
                <li className="flex items-center gap-2 shrink-0">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-semibold inline-flex items-center justify-center tabular-nums ${
                      done
                        ? 'bg-[#2586C7] text-white'
                        : active
                          ? 'bg-[#102C4E] text-white'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : step.id}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-medium whitespace-nowrap ${
                      active ? 'text-[#102C4E]' : done ? 'text-[#2586C7]' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </li>
                {idx < STEPS.length - 1 && (
                  <li className="flex-1 h-px bg-slate-200 mx-1" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
