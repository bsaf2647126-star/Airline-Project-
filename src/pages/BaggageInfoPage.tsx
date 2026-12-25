import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';
import type { CabinClass } from '../types';

export const BaggageInfoPage: React.FC = () => {
  const { state } = useApp();
  const [selectedCode, setSelectedCode] = useState(state.airlines[0].code);
  const [cabin, setCabin] = useState<CabinClass>('Economy');
  const [extraKg, setExtraKg] = useState(0);

  const selectedAirline = state.airlines.find((a) => a.code === selectedCode) || state.airlines[0];
  const includedChecked =
    cabin === 'Business'
      ? selectedAirline.checkedBaggageBusinessKg
      : cabin === 'Premium Economy'
        ? selectedAirline.checkedBaggagePremiumKg
        : selectedAirline.checkedBaggageEconomyKg;

  const estimatedExcessFee =
    extraKg === 10
      ? selectedAirline.extraBag10KgPkr
      : extraKg === 20
        ? selectedAirline.extraBag20KgPkr
        : extraKg * selectedAirline.excessBagPerKgPkr;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#2586C7] mb-2">Allowance Guide</p>
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-bold text-[#102C4E] tracking-tight mb-3">
          Baggage Information
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Cabin, checked, and additional baggage allowances vary across our six partner carriers and cabin classes. Values below reflect the active configured rules.
        </p>
      </div>

      {/* Interactive estimator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-10">
        <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#102C4E] mb-5">
          Check Allowance &amp; Pre-Paid Extra Weight
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Airline</label>
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-medium text-[#102C4E]"
            >
              {state.airlines.map((a) => (
                <option key={a.code} value={a.code}>{a.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Cabin Class</label>
            <select
              value={cabin}
              onChange={(e) => setCabin(e.target.value as CabinClass)}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-medium text-[#102C4E]"
            >
              <option value="Economy">Economy</option>
              <option value="Premium Economy">Premium Economy</option>
              <option value="Business">Business</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Additional Checked Weight</label>
            <select
              value={extraKg}
              onChange={(e) => setExtraKg(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-lg border border-slate-200 text-sm font-medium text-[#102C4E]"
            >
              <option value={0}>Included allowance only</option>
              <option value={10}>+10 kg pre-paid bundle</option>
              <option value={20}>+20 kg pre-paid bundle</option>
              <option value={5}>+5 kg at airport excess rate</option>
            </select>
          </div>
          <div className="bg-[#F5F8FC] rounded-xl p-3.5 border border-slate-200/70">
            <p className="text-xs text-slate-500">Total Checked Weight</p>
            <p className="font-[var(--font-display)] text-xl font-bold text-[#102C4E] tabular-nums">
              {includedChecked + extraKg} kg
            </p>
            <p className="text-xs text-[#2586C7] tabular-nums">
              {extraKg > 0 ? `+ ${formatPkr(estimatedExcessFee)}` : 'No extra charge'}
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#102C4E] text-white text-left">
                <th className="py-3.5 px-5 font-medium">Airline</th>
                <th className="py-3.5 px-4 font-medium text-right">Cabin Bag</th>
                <th className="py-3.5 px-4 font-medium text-right">Economy Checked</th>
                <th className="py-3.5 px-4 font-medium text-right">Premium Eco</th>
                <th className="py-3.5 px-4 font-medium text-right">Business</th>
                <th className="py-3.5 px-4 font-medium text-right">+10 kg Pre-Paid</th>
                <th className="py-3.5 px-4 font-medium text-right">+20 kg Pre-Paid</th>
                <th className="py-3.5 px-5 font-medium text-right">Airport Excess/kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.airlines.map((a) => (
                <tr key={a.code} className="hover:bg-[#F5F8FC]/60">
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <AirlineEmblem code={a.code} size="sm" />
                      <div>
                        <p className="font-semibold text-[#102C4E]">{a.shortName}</p>
                        <p className="text-xs text-slate-400">1 piece cabin</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right tabular-nums">{a.cabinBaggageKg} kg</td>
                  <td className="py-4 px-4 text-right tabular-nums">{a.checkedBaggageEconomyKg} kg</td>
                  <td className="py-4 px-4 text-right tabular-nums">{a.checkedBaggagePremiumKg} kg</td>
                  <td className="py-4 px-4 text-right tabular-nums">{a.checkedBaggageBusinessKg} kg</td>
                  <td className="py-4 px-4 text-right tabular-nums font-medium text-[#102C4E]">
                    {formatPkr(a.extraBag10KgPkr)}
                  </td>
                  <td className="py-4 px-4 text-right tabular-nums font-medium text-[#102C4E]">
                    {formatPkr(a.extraBag20KgPkr)}
                  </td>
                  <td className="py-4 px-5 text-right tabular-nums text-slate-600">
                    {formatPkr(a.excessBagPerKgPkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Actual baggage weight and piece allowances depend on the purchased fare brand and route. Review exact conditions during{' '}
        <Link to="/book" className="text-[#2586C7] underline">flight booking</Link>.
      </p>
    </div>
  );
};
