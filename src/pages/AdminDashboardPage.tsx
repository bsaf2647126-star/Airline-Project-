import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  LayoutDashboard,
  Plane,
  DollarSign,
  ClipboardList,
  CreditCard,
  BarChart3,
  Luggage,
  Percent,
  RotateCcw,
  FileText,
  Upload,
  Download,
  Plus,
  Trash2,
  Users,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AirlineEmblem } from '../components/AirlineMark';
import { formatPkr } from '../utils/pricing';
import { exportSalesExcel, exportSalesPdf, parseDatasetFile } from '../utils/exports';
import type { BookingChannel, BookingRecord, CabinClass, PaymentMethod } from '../types';

type AdminSection =
  | 'overview'
  | 'flights'
  | 'fares'
  | 'bookings'
  | 'payments'
  | 'reports'
  | 'airlines'
  | 'tax'
  | 'refunds'
  | 'policies';

const CHART_COLORS = ['#102C4E', '#2586C7', '#D6AE68', '#5C0632', '#006747', '#C8102E'];

export const AdminDashboardPage: React.FC = () => {
  const {
    state,
    addFlight,
    updateFlight,
    deleteFlight,
    updateAirline,
    updateTaxConfig,
    updateBookingStatus,
    addManualBooking,
    updateRefundStatus,
    updatePolicy,
    importRecords,
    toggleChannel,
    getAirline,
    notify,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sectionFromPath = (): AdminSection => {
    const p = location.pathname;
    if (p.includes('/flights')) return 'flights';
    if (p.includes('/fares')) return 'fares';
    if (p.includes('/bookings')) return 'bookings';
    if (p.includes('/payments')) return 'payments';
    if (p.includes('/reports')) return 'reports';
    return 'overview';
  };

  const [section, setSection] = useState<AdminSection>(sectionFromPath);

  // Add flight form
  const [newFlight, setNewFlight] = useState({
    airlineCode: 'EK',
    flightNumber: '',
    origin: 'KHI',
    destination: 'DXB',
    departureTime: '10:00',
    arrivalTime: '11:30',
    durationMinutes: 150,
    aircraft: 'Boeing 777-300ER',
    ecoFare: 72000,
    premFare: 110000,
    bizFare: 225000,
  });

  // Tax form
  const [taxRate, setTaxRate] = useState(state.taxConfig.ratePercent);
  const [taxActive, setTaxActive] = useState(state.taxConfig.isActive);

  // Manual channel booking form
  const [manualChannel, setManualChannel] = useState<BookingChannel>('Travel Agency');
  const [manualFlightId, setManualFlightId] = useState(state.flights[0]?.id || '');
  const [manualPayment, setManualPayment] = useState<PaymentMethod>('Bank Transfer');
  const [manualTickets, setManualTickets] = useState(1);
  const [manualCustomerName, setManualCustomerName] = useState('');

  // Aggregations
  const metrics = useMemo(() => {
    const totalBookings = state.bookings.length;
    const totalTickets = state.bookings.reduce((s, b) => s + b.numberOfTickets, 0);
    const totalRevenue = state.bookings.reduce((s, b) => s + b.totalAmountPkr, 0);
    const pendingPayments = state.bookings.filter((b) => b.paymentStatus === 'Pending').length;
    const confirmedBookings = state.bookings.filter((b) => b.status === 'Confirmed').length;

    const byAirline = state.airlines.map((a) => {
      const matched = state.bookings.filter((b) => b.outboundAirlineCode === a.code);
      return {
        name: a.shortName,
        code: a.code,
        revenue: matched.reduce((s, b) => s + b.totalAmountPkr, 0),
        tickets: matched.reduce((s, b) => s + b.numberOfTickets, 0),
        bookings: matched.length,
      };
    });

    const byChannel = (['Website', 'Mobile App', 'Travel Agency', 'Airport Counter'] as BookingChannel[]).map(
      (ch) => ({
        name: ch,
        value: state.bookings
          .filter((b) => b.bookingChannel === ch)
          .reduce((s, b) => s + b.totalAmountPkr, 0),
        count: state.bookings.filter((b) => b.bookingChannel === ch).length,
      })
    );

    const byCabin = (['Economy', 'Premium Economy', 'Business'] as CabinClass[]).map((c) => ({
      name: c,
      tickets: state.bookings.filter((b) => b.cabinClass === c).reduce((s, b) => s + b.numberOfTickets, 0),
      revenue: state.bookings.filter((b) => b.cabinClass === c).reduce((s, b) => s + b.totalAmountPkr, 0),
    }));

    const byPayment = (['Credit Card', 'Debit Card', 'Bank Transfer', 'Mobile Wallet', 'Cash'] as PaymentMethod[]).map(
      (m) => ({
        name: m,
        revenue: state.bookings.filter((b) => b.paymentMethod === m).reduce((s, b) => s + b.totalAmountPkr, 0),
        tax: state.bookings.filter((b) => b.paymentMethod === m).reduce((s, b) => s + b.localCardTaxPkr, 0),
      })
    );

    return { totalBookings, totalTickets, totalRevenue, pendingPayments, confirmedBookings, byAirline, byChannel, byCabin, byPayment };
  }, [state.bookings, state.airlines]);

  // Access protection
  if (!state.currentUser || state.currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShieldCheck className="w-10 h-10 text-[#D6AE68] mx-auto mb-3" />
        <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] mb-2">
          Administrator Access Required
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Sign in with an authorised administrator account to manage airlines, routes, fares, bookings, tax rules, and reports.
        </p>
        <Link
          to="/login"
          className="inline-block px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-semibold hover:bg-[#0B1F38]"
        >
          Sign In as Admin
        </Link>
      </div>
    );
  }

  const goSection = (id: AdminSection) => {
    setSection(id);
    if (['flights', 'fares', 'bookings', 'payments', 'reports'].includes(id)) {
      navigate(`/admin/${id}`);
    } else {
      navigate('/admin');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importedBookings, count } = await parseDatasetFile(file, state.airlines, state.flights);
      importRecords(importedBookings);
      notify(`Parsed ${count} records from ${file.name}.`, 'success');
    } catch {
      notify('Unable to parse file. Please upload a valid .xlsx or .csv dataset.', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'flights', label: 'Flight Management', icon: <Plane className="w-4 h-4" /> },
    { id: 'fares', label: 'Fare Management', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'bookings', label: 'Booking Management', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'payments', label: 'Payment Management', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'reports', label: 'Sales Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'airlines', label: 'Airlines & Baggage', icon: <Luggage className="w-4 h-4" /> },
    { id: 'tax', label: 'Tax & Channels', icon: <Percent className="w-4 h-4" /> },
    { id: 'refunds', label: 'Refund Management', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'policies', label: 'Travel Policies', icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F5F8FC] flex flex-col lg:flex-row">
      {/* Navy Admin Sidebar */}
      <aside className="lg:w-64 bg-[#102C4E] text-white shrink-0 p-4 lg:p-5">
        <div className="pb-4 mb-4 border-b border-white/10">
          <p className="text-xs text-[#D6AE68] font-medium">Operations Portal</p>
          <p className="font-[var(--font-display)] text-sm font-semibold mt-0.5 truncate">
            {state.currentUser.fullName}
          </p>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goSection(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors text-left ${
                section === item.id
                  ? 'bg-[#2586C7] text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] capitalize">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Base Fare per Ticket kept separate from Gross Ticket Sales · Tax rate: {state.taxConfig.ratePercent}% local cards
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={handleImportFile}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#102C4E] hover:bg-slate-50"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Excel / CSV
            </button>
            <button
              type="button"
              onClick={() => exportSalesExcel(state.bookings, state.airlines)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#102C4E] text-white hover:bg-[#0B1F38]"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              type="button"
              onClick={() => exportSalesPdf(state.bookings, state.airlines)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#2586C7] text-white hover:bg-[#1B6CA3]"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Overview */}
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                { label: 'Total Bookings', value: String(metrics.totalBookings), icon: <ClipboardList className="w-5 h-5 text-[#2586C7]" /> },
                { label: 'Total Ticket Sales', value: String(metrics.totalTickets), icon: <Users className="w-5 h-5 text-[#102C4E]" /> },
                { label: 'Total Revenue', value: formatPkr(metrics.totalRevenue), icon: <DollarSign className="w-5 h-5 text-[#D6AE68]" /> },
                { label: 'Total Passengers', value: String(metrics.totalTickets), icon: <Globe className="w-5 h-5 text-[#2586C7]" /> },
                { label: 'Pending Payments', value: String(metrics.pendingPayments), icon: <CreditCard className="w-5 h-5 text-amber-600" /> },
                { label: 'Confirmed Bookings', value: String(metrics.confirmedBookings), icon: <ShieldCheck className="w-5 h-5 text-emerald-600" /> },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">{kpi.label}</p>
                    <p className="font-[var(--font-display)] text-2xl font-bold text-[#102C4E] tabular-nums mt-1">
                      {kpi.value}
                    </p>
                  </div>
                  {kpi.icon}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4">
                  Airline-Wise Revenue Performance (PKR)
                </h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.byAirline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#263746' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                      <Tooltip formatter={(val: unknown) => formatPkr(Number(val))} />
                      <Bar dataKey="revenue" fill="#102C4E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4">
                  Sales by Booking Channel
                </h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={metrics.byChannel} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                        {metrics.byChannel.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: unknown) => formatPkr(Number(val))} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                  {metrics.byChannel.map((ch, idx) => (
                    <div key={ch.name} className="flex items-center justify-between gap-2 text-slate-600">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                        {ch.name}
                      </span>
                      <span className="tabular-nums font-medium">{ch.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Flight Management */}
        {section === 'flights' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFlight.flightNumber.trim()) return;
                addFlight({
                  airlineCode: newFlight.airlineCode,
                  flightNumber: newFlight.flightNumber.trim().toUpperCase(),
                  origin: newFlight.origin,
                  destination: newFlight.destination,
                  departureTime: newFlight.departureTime,
                  arrivalTime: newFlight.arrivalTime,
                  durationMinutes: Number(newFlight.durationMinutes),
                  stops: 0,
                  aircraft: newFlight.aircraft,
                  availableSeats: 40,
                  baseFaresPkr: {
                    Economy: Number(newFlight.ecoFare),
                    'Premium Economy': Number(newFlight.premFare),
                    Business: Number(newFlight.bizFare),
                  },
                  childFareFactor: 0.75,
                  isRefundableAvailable: true,
                  isActive: true,
                });
                setNewFlight((prev) => ({ ...prev, flightNumber: '' }));
              }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#2586C7]" />
                Add New Flight Schedule &amp; Route Fares
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <select
                  value={newFlight.airlineCode}
                  onChange={(e) => setNewFlight({ ...newFlight, airlineCode: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  {state.airlines.map((a) => (
                    <option key={a.code} value={a.code}>{a.shortName}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Flight No. (e.g. EK 603)"
                  value={newFlight.flightNumber}
                  onChange={(e) => setNewFlight({ ...newFlight, flightNumber: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                />
                <select
                  value={newFlight.origin}
                  onChange={(e) => setNewFlight({ ...newFlight, origin: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  {state.airports.map((ap) => <option key={ap.code} value={ap.code}>{ap.code} — {ap.city}</option>)}
                </select>
                <select
                  value={newFlight.destination}
                  onChange={(e) => setNewFlight({ ...newFlight, destination: e.target.value })}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  {state.airports.map((ap) => <option key={ap.code} value={ap.code}>{ap.code} — {ap.city}</option>)}
                </select>
                <input
                  type="number"
                  placeholder="Eco Base PKR"
                  value={newFlight.ecoFare}
                  onChange={(e) => setNewFlight({ ...newFlight, ecoFare: Number(e.target.value) })}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm tabular-nums"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#102C4E] text-white hover:bg-[#0B1F38]">
                  Add Flight
                </button>
              </div>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#102C4E] text-white text-left">
                      <th className="py-3 px-4 font-medium">Flight</th>
                      <th className="py-3 px-4 font-medium">Route</th>
                      <th className="py-3 px-4 font-medium">Times</th>
                      <th className="py-3 px-4 font-medium text-right">Economy Base</th>
                      <th className="py-3 px-4 font-medium text-right">Seats</th>
                      <th className="py-3 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.flights.map((f) => (
                      <tr key={f.id} className="hover:bg-[#F5F8FC]/60">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <AirlineEmblem code={f.airlineCode} size="sm" />
                            <span className="font-mono text-xs font-semibold text-[#102C4E]">{f.flightNumber}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#102C4E]">{f.origin} → {f.destination}</td>
                        <td className="py-3 px-4 text-xs tabular-nums text-slate-600">{f.departureTime} – {f.arrivalTime}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-medium">{formatPkr(f.baseFaresPkr.Economy)}</td>
                        <td className="py-3 px-4 text-right tabular-nums">{f.availableSeats}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => deleteFlight(f.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                            aria-label={`Delete flight ${f.flightNumber}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Fare Management */}
        {section === 'fares' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#102C4E] text-white text-left">
                    <th className="py-3 px-4 font-medium">Flight &amp; Route</th>
                    <th className="py-3 px-4 font-medium">Economy Base (PKR)</th>
                    <th className="py-3 px-4 font-medium">Premium Eco (PKR)</th>
                    <th className="py-3 px-4 font-medium">Business Base (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.flights.map((fl) => (
                    <tr key={fl.id}>
                      <td className="py-3 px-4">
                        <p className="font-mono text-xs font-semibold text-[#102C4E]">{fl.flightNumber}</p>
                        <p className="text-xs text-slate-500">{fl.origin} → {fl.destination}</p>
                      </td>
                      {(['Economy', 'Premium Economy', 'Business'] as CabinClass[]).map((cabin) => (
                        <td key={cabin} className="py-3 px-4">
                          <input
                            type="number"
                            value={fl.baseFaresPkr[cabin]}
                            onChange={(e) =>
                              updateFlight({
                                ...fl,
                                baseFaresPkr: { ...fl.baseFaresPkr, [cabin]: Math.max(0, Number(e.target.value)) },
                              })
                            }
                            className="w-36 h-9 px-2.5 rounded-lg border border-slate-200 text-sm tabular-nums"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Booking Management */}
        {section === 'bookings' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fl = state.flights.find((f) => f.id === manualFlightId);
                if (!fl || !manualCustomerName.trim()) return;
                const baseTotal = fl.baseFaresPkr.Economy * manualTickets;
                const isCard = manualPayment === 'Credit Card' || manualPayment === 'Debit Card';
                const tax = isCard ? Math.round((baseTotal * state.taxConfig.ratePercent) / 100) : 0;
                const record: BookingRecord = {
                  id: `bk-adm-${Date.now()}`,
                  bookingReference: `MS${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
                  tripType: 'one-way',
                  outboundFlightId: fl.id,
                  outboundFlightNumber: fl.flightNumber,
                  outboundAirlineCode: fl.airlineCode,
                  origin: fl.origin,
                  destination: fl.destination,
                  departureDate: new Date().toISOString().slice(0, 10),
                  cabinClass: 'Economy',
                  refundability: 'non-refundable',
                  baggageLabel: 'Included standard baggage',
                  bookingChannel: manualChannel,
                  paymentMethod: manualPayment,
                  paymentStatus: manualPayment === 'Cash' ? 'Pending' : 'Successful',
                  status: manualPayment === 'Cash' ? 'Pending' : 'Confirmed',
                  adults: manualTickets,
                  children: 0,
                  numberOfTickets: manualTickets,
                  baseFarePerTicketPkr: fl.baseFaresPkr.Economy,
                  baseFareTotalPkr: baseTotal,
                  refundableChargePkr: 0,
                  baggageChargePkr: 0,
                  seatChargePkr: 0,
                  eligibleSubtotalPkr: baseTotal,
                  localCardTaxPkr: tax,
                  totalAmountPkr: baseTotal + tax,
                  passengers: [
                    {
                      id: `pax-adm-${Date.now()}`,
                      firstName: manualCustomerName.split(' ')[0],
                      lastName: manualCustomerName.split(' ').slice(1).join(' ') || 'Traveler',
                      passengerType: 'Adult',
                      dateOfBirth: '1990-01-01',
                      gender: 'Other',
                      nationality: 'Pakistan',
                      documentNumber: 'COUNTER',
                      email: 'counter@meridiansky.pk',
                      mobileNumber: '+92 300 0000000',
                    },
                  ],
                  contactEmail: 'counter@meridiansky.pk',
                  contactPhone: '+92 300 0000000',
                  createdAt: new Date().toISOString(),
                };
                addManualBooking(record);
                setManualCustomerName('');
              }}
              className="bg-white rounded-2xl border border-slate-200 p-6"
            >
              <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4">
                Record Booking from Alternative Channel
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  required
                  placeholder="Passenger Full Name"
                  value={manualCustomerName}
                  onChange={(e) => setManualCustomerName(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                />
                <select
                  value={manualFlightId}
                  onChange={(e) => setManualFlightId(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  {state.flights.map((fl) => (
                    <option key={fl.id} value={fl.id}>{fl.flightNumber} ({fl.origin}-{fl.destination})</option>
                  ))}
                </select>
                <select
                  value={manualChannel}
                  onChange={(e) => setManualChannel(e.target.value as BookingChannel)}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  {state.bookingChannels.map((ch) => <option key={ch.name} value={ch.name}>{ch.name}</option>)}
                </select>
                <select
                  value={manualPayment}
                  onChange={(e) => setManualPayment(e.target.value as PaymentMethod)}
                  className="h-10 px-3 rounded-lg border border-slate-200 text-sm"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Mobile Wallet">Mobile Wallet</option>
                  <option value="Cash">Cash</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={manualTickets}
                    onChange={(e) => setManualTickets(Number(e.target.value))}
                    className="w-16 h-10 px-2 rounded-lg border border-slate-200 text-sm tabular-nums"
                  />
                  <button type="submit" className="flex-1 h-10 rounded-lg bg-[#102C4E] text-white text-xs font-semibold">
                    Record
                  </button>
                </div>
              </div>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#102C4E] text-white text-left">
                      <th className="py-3 px-4 font-medium">PNR</th>
                      <th className="py-3 px-4 font-medium">Flight &amp; Route</th>
                      <th className="py-3 px-4 font-medium">Channel</th>
                      <th className="py-3 px-4 font-medium">Payment</th>
                      <th className="py-3 px-4 font-medium text-right">Base/Ticket</th>
                      <th className="py-3 px-4 font-medium text-right">Gross Sales</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-[#102C4E]">{b.bookingReference}</td>
                        <td className="py-3 px-4 text-xs">{b.outboundFlightNumber} · {b.origin}-{b.destination}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{b.bookingChannel}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{b.paymentMethod}</td>
                        <td className="py-3 px-4 text-right tabular-nums text-xs">{formatPkr(b.baseFarePerTicketPkr)}</td>
                        <td className="py-3 px-4 text-right tabular-nums font-semibold text-[#102C4E]">{formatPkr(b.totalAmountPkr)}</td>
                        <td className="py-3 px-4">
                          <select
                            value={b.status}
                            onChange={(e) =>
                              updateBookingStatus(
                                b.bookingReference,
                                e.target.value as BookingRecord['status'],
                                e.target.value === 'Confirmed' ? 'Successful' : undefined
                              )
                            }
                            className="h-8 px-2 rounded border border-slate-200 text-xs"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Pending">Pending</option>
                            <option value="Cancellation Requested">Cancellation Requested</option>
                            <option value="Modification Requested">Modification Requested</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Payment Management */}
        {section === 'payments' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#102C4E] text-white text-left">
                    <th className="py-3 px-4 font-medium">PNR</th>
                    <th className="py-3 px-4 font-medium">Method</th>
                    <th className="py-3 px-4 font-medium text-right">Subtotal</th>
                    <th className="py-3 px-4 font-medium text-right">Local Card Tax</th>
                    <th className="py-3 px-4 font-medium text-right">Total</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 px-4 font-mono text-xs text-[#102C4E]">{b.bookingReference}</td>
                      <td className="py-3 px-4 text-xs">{b.paymentMethod}{b.cardLast4 ? ` (•••• ${b.cardLast4})` : ''}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs">{formatPkr(b.eligibleSubtotalPkr)}</td>
                      <td className="py-3 px-4 text-right tabular-nums text-xs text-amber-700">{formatPkr(b.localCardTaxPkr)}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">{formatPkr(b.totalAmountPkr)}</td>
                      <td className="py-3 px-4">
                        <select
                          value={b.paymentStatus}
                          onChange={(e) =>
                            updateBookingStatus(
                              b.bookingReference,
                              e.target.value === 'Successful' ? 'Confirmed' : b.status,
                              e.target.value as BookingRecord['paymentStatus']
                            )
                          }
                          className="h-8 px-2 rounded border border-slate-200 text-xs"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Successful">Successful</option>
                          <option value="Failed">Failed</option>
                          <option value="Refunded">Refunded</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sales Reports */}
        {section === 'reports' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4">
                  Cabin-Class Performance (Tickets)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.byCabin}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="tickets" fill="#2586C7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-4">
                  Payment Method Revenue &amp; Card Tax
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.byPayment}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                      <Tooltip formatter={(val: unknown) => formatPkr(Number(val))} />
                      <Bar dataKey="revenue" fill="#102C4E" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="tax" fill="#D6AE68" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Airlines & Baggage Config */}
        {section === 'airlines' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {state.airlines.map((air) => (
              <div key={air.code} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <AirlineEmblem code={air.code} />
                  <div>
                    <h3 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">{air.name}</h3>
                    <p className="text-xs text-slate-400">Hub {air.hubAirport}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <label className="block">
                    <span className="text-slate-500">Eco Bag (kg)</span>
                    <input
                      type="number"
                      value={air.checkedBaggageEconomyKg}
                      onChange={(e) => updateAirline({ ...air, checkedBaggageEconomyKg: Number(e.target.value) })}
                      className="w-full h-9 mt-1 px-2 rounded border border-slate-200 tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500">+10 kg (PKR)</span>
                    <input
                      type="number"
                      value={air.extraBag10KgPkr}
                      onChange={(e) => updateAirline({ ...air, extraBag10KgPkr: Number(e.target.value) })}
                      className="w-full h-9 mt-1 px-2 rounded border border-slate-200 tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500">Refund Add-on</span>
                    <input
                      type="number"
                      value={air.refundableSurchargePkr}
                      onChange={(e) => updateAirline({ ...air, refundableSurchargePkr: Number(e.target.value) })}
                      className="w-full h-9 mt-1 px-2 rounded border border-slate-200 tabular-nums"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tax & Booking Channels */}
        {section === 'tax' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateTaxConfig({ ...state.taxConfig, ratePercent: taxRate, isActive: taxActive });
              }}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E]">
                Local Pakistani Card Tax Configuration
              </h2>
              <p className="text-xs text-slate-600">{state.taxConfig.description}</p>
              <label className="block text-sm">
                <span className="text-xs text-slate-500">Tax Rate (%)</span>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={50}
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full h-11 mt-1 px-3 rounded-lg border border-slate-200 tabular-nums"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-[#102C4E]">
                <input
                  type="checkbox"
                  checked={taxActive}
                  onChange={(e) => setTaxActive(e.target.checked)}
                  className="accent-[#2586C7]"
                />
                Apply to Credit Card &amp; Debit Card payments
              </label>
              <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#102C4E] text-white text-sm font-semibold">
                Save Tax Rule
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="font-[var(--font-display)] text-base font-semibold text-[#102C4E] mb-2">
                Booking Channels
              </h2>
              {state.bookingChannels.map((ch) => (
                <div key={ch.name} className="flex items-center justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-[#102C4E]">{ch.name}</p>
                    <p className="text-xs text-slate-500">{ch.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleChannel(ch.name)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                      ch.isActive ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {ch.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Refund Management */}
        {section === 'refunds' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#102C4E] text-white text-left">
                    <th className="py-3 px-4 font-medium">PNR</th>
                    <th className="py-3 px-4 font-medium">Passenger</th>
                    <th className="py-3 px-4 font-medium">Airline</th>
                    <th className="py-3 px-4 font-medium text-right">Refund Est.</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.refunds.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-mono text-xs text-[#102C4E]">{r.bookingReference}</td>
                      <td className="py-3 px-4 text-xs">{r.passengerName}</td>
                      <td className="py-3 px-4 text-xs">{getAirline(r.airlineCode)?.shortName || r.airlineCode}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-medium">{formatPkr(r.refundAmountPkr)}</td>
                      <td className="py-3 px-4">
                        <select
                          value={r.status}
                          onChange={(e) => updateRefundStatus(r.id, e.target.value as typeof r.status)}
                          className="h-8 px-2 rounded border border-slate-200 text-xs"
                        >
                          <option value="Requested">Requested</option>
                          <option value="Approved">Approved</option>
                          <option value="Processed">Processed</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Editable Travel Policies */}
        {section === 'policies' && (
          <div className="space-y-4">
            {state.policies.map((pol) => (
              <div key={pol.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <p className="text-xs font-semibold text-[#2586C7]">{pol.category}</p>
                <input
                  type="text"
                  value={pol.title}
                  onChange={(e) => updatePolicy({ ...pol, title: e.target.value, updatedAt: new Date().toISOString().slice(0, 10) })}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-semibold text-[#102C4E]"
                />
                <textarea
                  rows={2}
                  value={pol.content}
                  onChange={(e) => updatePolicy({ ...pol, content: e.target.value, updatedAt: new Date().toISOString().slice(0, 10) })}
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm text-slate-600"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
