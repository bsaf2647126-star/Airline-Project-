import React, { createContext, useContext, useEffect, useState } from 'react';
import { getInitialState } from '../data/seedData';
import type {
  Airline,
  Airport,
  AppState,
  BaggageSelection,
  BookingDraft,
  BookingRecord,
  BookingStatus,
  Flight,
  PassengerDetail,
  PaymentMethod,
  PaymentStatus,
  RefundabilityOption,
  RefundRequest,
  SearchCriteria,
  SeatSelection,
  TaxConfig,
  TravelPolicy,
  UserAccount,
} from '../types';

const STORAGE_KEY = 'meridian_sky_state_v1';
const DRAFT_KEY = 'meridian_sky_draft_v1';

const defaultSearch = (): SearchCriteria => {
  const dep = new Date();
  dep.setDate(dep.getDate() + 14);
  const ret = new Date();
  ret.setDate(ret.getDate() + 21);
  return {
    tripType: 'one-way',
    origin: 'KHI',
    destination: 'DXB',
    departureDate: dep.toISOString().slice(0, 10),
    returnDate: ret.toISOString().slice(0, 10),
    adults: 1,
    children: 0,
    cabinClass: 'Economy',
    airlineCode: '',
  };
};

const defaultDraft = (): BookingDraft => ({
  search: defaultSearch(),
  outboundFlight: null,
  returnFlight: null,
  refundability: 'non-refundable',
  baggage: {
    type: 'included',
    label: 'With included baggage',
    extraWeightKg: 0,
    pricePerPassengerPkr: 0,
  },
  outboundSeats: [],
  returnSeats: [],
  passengers: [],
  paymentMethod: 'Bank Transfer',
  lastBookingReference: null,
});

interface AppContextValue {
  state: AppState;
  draft: BookingDraft;
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  notify: (message: string, type?: 'success' | 'info' | 'error') => void;
  updateSearch: (patch: Partial<SearchCriteria>) => void;
  setOutboundFlight: (flight: Flight | null) => void;
  setReturnFlight: (flight: Flight | null) => void;
  setRefundability: (option: RefundabilityOption) => void;
  setBaggage: (baggage: BaggageSelection) => void;
  setOutboundSeats: (seats: SeatSelection[]) => void;
  setReturnSeats: (seats: SeatSelection[]) => void;
  setPassengers: (passengers: PassengerDetail[]) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  resetDraftKeepSearch: () => void;
  completeBooking: (booking: BookingRecord) => void;
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: UserAccount };
  register: (payload: { fullName: string; email: string; phone: string; password: string }) => { ok: boolean; error?: string };
  logout: () => void;
  updateUserProfile: (patch: Partial<UserAccount>) => void;
  // Booking management
  findBooking: (reference: string, lastName?: string) => BookingRecord | undefined;
  requestCancellation: (reference: string, reason: string) => void;
  requestModification: (reference: string, note: string) => void;
  // Admin mutations
  addFlight: (flight: Omit<Flight, 'id'>) => void;
  updateFlight: (flight: Flight) => void;
  deleteFlight: (id: string) => void;
  updateAirline: (airline: Airline) => void;
  addAirport: (airport: Airport) => void;
  updateTaxConfig: (tax: TaxConfig) => void;
  updateBookingStatus: (reference: string, status: BookingStatus, paymentStatus?: PaymentStatus) => void;
  addManualBooking: (booking: BookingRecord) => void;
  updateRefundStatus: (id: string, status: RefundRequest['status']) => void;
  updatePolicy: (policy: TravelPolicy) => void;
  addPolicy: (policy: Omit<TravelPolicy, 'id' | 'updatedAt'>) => void;
  importRecords: (records: BookingRecord[]) => void;
  toggleChannel: (name: string) => void;
  getAirline: (code: string) => Airline | undefined;
  getAirport: (code: string) => Airport | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.airlines?.length === 6 && Array.isArray(parsed.flights)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed state
  }
  return getInitialState();
}

function loadDraft(): BookingDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      return { ...defaultDraft(), ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage error
  }
  return defaultDraft();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState);
  const [draft, setDraft] = useState<BookingDraft>(loadDraft);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore quota errors
    }
  }, [draft]);

  const notify = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  const updateSearch = (patch: Partial<SearchCriteria>) => {
    setDraft((prev) => ({
      ...prev,
      search: { ...prev.search, ...patch },
    }));
  };

  const setOutboundFlight = (flight: Flight | null) =>
    setDraft((prev) => ({ ...prev, outboundFlight: flight, outboundSeats: [] }));

  const setReturnFlight = (flight: Flight | null) =>
    setDraft((prev) => ({ ...prev, returnFlight: flight, returnSeats: [] }));

  const setRefundability = (refundability: RefundabilityOption) =>
    setDraft((prev) => ({ ...prev, refundability }));

  const setBaggage = (baggage: BaggageSelection) => setDraft((prev) => ({ ...prev, baggage }));
  const setOutboundSeats = (outboundSeats: SeatSelection[]) => setDraft((prev) => ({ ...prev, outboundSeats }));
  const setReturnSeats = (returnSeats: SeatSelection[]) => setDraft((prev) => ({ ...prev, returnSeats }));
  const setPassengers = (passengers: PassengerDetail[]) => setDraft((prev) => ({ ...prev, passengers }));
  const setPaymentMethod = (paymentMethod: PaymentMethod) => setDraft((prev) => ({ ...prev, paymentMethod }));

  const resetDraftKeepSearch = () =>
    setDraft((prev) => ({
      ...defaultDraft(),
      search: prev.search,
    }));

  const completeBooking = (booking: BookingRecord) => {
    setState((prev) => {
      const nextOccupied = { ...prev.occupiedSeats };
      const outKey = `${booking.outboundFlightId}_${booking.departureDate}`;
      const newOutSeats = booking.passengers.map((p) => p.outboundSeat).filter(Boolean) as string[];
      nextOccupied[outKey] = Array.from(new Set([...(nextOccupied[outKey] || []), ...newOutSeats]));

      if (booking.returnFlightId && booking.returnDate) {
        const retKey = `${booking.returnFlightId}_${booking.returnDate}`;
        const newRetSeats = booking.passengers.map((p) => p.returnSeat).filter(Boolean) as string[];
        nextOccupied[retKey] = Array.from(new Set([...(nextOccupied[retKey] || []), ...newRetSeats]));
      }

      const nextFlights = prev.flights.map((fl) => {
        if (fl.id === booking.outboundFlightId || fl.id === booking.returnFlightId) {
          return { ...fl, availableSeats: Math.max(0, fl.availableSeats - booking.numberOfTickets) };
        }
        return fl;
      });

      return {
        ...prev,
        bookings: [booking, ...prev.bookings],
        occupiedSeats: nextOccupied,
        flights: nextFlights,
      };
    });
    setDraft((prev) => ({ ...prev, lastBookingReference: booking.bookingReference }));
  };

  // Demo credentials clearly labeled for preview; production uses Supabase Auth
  const login = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both email address and password.' };
    }
    if (cleanEmail === 'admin@meridiansky.pk' && password === 'AdminSky2026!') {
      const adminUser = state.users.find((u) => u.email.toLowerCase() === cleanEmail)!;
      setState((prev) => ({ ...prev, currentUser: adminUser }));
      notify('Signed in as Administrator', 'success');
      return { ok: true, user: adminUser };
    }
    if (cleanEmail === 'customer@meridiansky.pk' && password === 'Travel2026!') {
      const custUser = state.users.find((u) => u.email.toLowerCase() === cleanEmail)!;
      setState((prev) => ({ ...prev, currentUser: custUser }));
      notify(`Welcome back, ${custUser.fullName.split(' ')[0]}`, 'success');
      return { ok: true, user: custUser };
    }
    const existing = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing && password.length >= 6) {
      setState((prev) => ({ ...prev, currentUser: existing }));
      notify(`Welcome back, ${existing.fullName.split(' ')[0]}`, 'success');
      return { ok: true, user: existing };
    }
    return { ok: false, error: 'Invalid credentials. Try the demo accounts shown below.' };
  };

  const register = (payload: { fullName: string; email: string; phone: string; password: string }) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      phone: payload.phone.trim(),
      nationality: 'Pakistan',
      documentNumber: '',
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUser: newUser,
    }));
    notify('Account created and signed in.', 'success');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    notify('Signed out safely.', 'info');
  };

  const updateUserProfile = (patch: Partial<UserAccount>) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updated = { ...prev.currentUser, ...patch };
      return {
        ...prev,
        currentUser: updated,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      };
    });
    notify('Profile updated.', 'success');
  };

  const findBooking = (reference: string, lastName?: string) => {
    const ref = reference.trim().toUpperCase();
    return state.bookings.find((b) => {
      if (b.bookingReference.toUpperCase() !== ref) return false;
      if (!lastName || !lastName.trim()) return true;
      const target = lastName.trim().toLowerCase();
      return b.passengers.some((p) => p.lastName.toLowerCase() === target);
    });
  };

  const requestCancellation = (reference: string, reason: string) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.bookingReference === reference);
      if (!target) return prev;
      const airline = prev.airlines.find((a) => a.code === target.outboundAirlineCode);
      const penalty = target.refundability === 'refundable' ? airline?.refundableCancelFeePkr || 0 : target.eligibleSubtotalPkr;
      const refundEst = target.refundability === 'refundable' ? Math.max(0, target.eligibleSubtotalPkr - penalty) : 0;
      const newRefund: RefundRequest = {
        id: `ref-${Date.now()}`,
        bookingReference: target.bookingReference,
        airlineCode: target.outboundAirlineCode,
        passengerName: target.passengers[0]
          ? `${target.passengers[0].firstName} ${target.passengers[0].lastName}`
          : target.contactEmail,
        requestedReason: reason,
        refundAmountPkr: refundEst,
        penaltyPkr: penalty,
        status: 'Requested',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.bookingReference === reference
            ? {
                ...b,
                status: 'Cancellation Requested',
                cancellationReason: reason,
                refundEligible: b.refundability === 'refundable',
                refundEstimatePkr: refundEst,
              }
            : b
        ),
        refunds: [newRefund, ...prev.refunds],
      };
    });
    notify(`Cancellation request logged for ${reference}.`, 'info');
  };

  const requestModification = (reference: string, note: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.bookingReference === reference
          ? { ...b, status: 'Modification Requested', modificationNote: note }
          : b
      ),
    }));
    notify(`Modification request submitted for ${reference}.`, 'info');
  };

  // Admin actions
  const addFlight = (flight: Omit<Flight, 'id'>) => {
    setState((prev) => ({
      ...prev,
      flights: [{ ...flight, id: `fl-${Date.now()}` }, ...prev.flights],
    }));
    notify(`Added flight ${flight.flightNumber}.`, 'success');
  };

  const updateFlight = (flight: Flight) => {
    setState((prev) => ({
      ...prev,
      flights: prev.flights.map((f) => (f.id === flight.id ? flight : f)),
    }));
    notify(`Updated flight ${flight.flightNumber}.`, 'success');
  };

  const deleteFlight = (id: string) => {
    setState((prev) => ({
      ...prev,
      flights: prev.flights.filter((f) => f.id !== id),
    }));
    notify('Flight removed from inventory.', 'info');
  };

  const updateAirline = (airline: Airline) => {
    setState((prev) => ({
      ...prev,
      airlines: prev.airlines.map((a) => (a.code === airline.code ? airline : a)),
    }));
    notify(`Updated ${airline.shortName} configuration.`, 'success');
  };

  const addAirport = (airport: Airport) => {
    setState((prev) => {
      if (prev.airports.some((a) => a.code === airport.code)) return prev;
      return { ...prev, airports: [...prev.airports, airport] };
    });
    notify(`Added airport ${airport.code}.`, 'success');
  };

  const updateTaxConfig = (taxConfig: TaxConfig) => {
    setState((prev) => ({ ...prev, taxConfig }));
    notify(`Tax rule updated to ${taxConfig.ratePercent}%.`, 'success');
  };

  const updateBookingStatus = (reference: string, status: BookingStatus, paymentStatus?: PaymentStatus) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.bookingReference === reference
          ? { ...b, status, paymentStatus: paymentStatus ?? b.paymentStatus }
          : b
      ),
    }));
    notify(`Booking ${reference} marked ${status}.`, 'success');
  };

  const addManualBooking = (booking: BookingRecord) => {
    setState((prev) => ({ ...prev, bookings: [booking, ...prev.bookings] }));
    notify(`Channel booking ${booking.bookingReference} added.`, 'success');
  };

  const updateRefundStatus = (id: string, status: RefundRequest['status']) => {
    setState((prev) => {
      const target = prev.refunds.find((r) => r.id === id);
      return {
        ...prev,
        refunds: prev.refunds.map((r) => (r.id === id ? { ...r, status } : r)),
        bookings:
          status === 'Processed' && target
            ? prev.bookings.map((b) =>
                b.bookingReference === target.bookingReference
                  ? { ...b, status: 'Cancelled', paymentStatus: 'Refunded' }
                  : b
              )
            : prev.bookings,
      };
    });
    notify(`Refund marked ${status}.`, 'success');
  };

  const updatePolicy = (policy: TravelPolicy) => {
    setState((prev) => ({
      ...prev,
      policies: prev.policies.map((p) => (p.id === policy.id ? policy : p)),
    }));
    notify(`Policy "${policy.title}" updated.`, 'success');
  };

  const addPolicy = (policy: Omit<TravelPolicy, 'id' | 'updatedAt'>) => {
    setState((prev) => ({
      ...prev,
      policies: [
        ...prev.policies,
        { ...policy, id: `pol-${Date.now()}`, updatedAt: new Date().toISOString().slice(0, 10) },
      ],
    }));
    notify(`Policy "${policy.title}" created.`, 'success');
  };

  const importRecords = (records: BookingRecord[]) => {
    setState((prev) => ({ ...prev, bookings: [...records, ...prev.bookings] }));
    notify(`Imported ${records.length} booking records from dataset.`, 'success');
  };

  const toggleChannel = (name: string) => {
    setState((prev) => ({
      ...prev,
      bookingChannels: prev.bookingChannels.map((c) =>
        c.name === name ? { ...c, isActive: !c.isActive } : c
      ),
    }));
  };

  const getAirline = (code: string) => state.airlines.find((a) => a.code === code);
  const getAirport = (code: string) => state.airports.find((a) => a.code === code);

  return (
    <AppContext.Provider
      value={{
        state,
        draft,
        toast,
        notify,
        updateSearch,
        setOutboundFlight,
        setReturnFlight,
        setRefundability,
        setBaggage,
        setOutboundSeats,
        setReturnSeats,
        setPassengers,
        setPaymentMethod,
        resetDraftKeepSearch,
        completeBooking,
        login,
        register,
        logout,
        updateUserProfile,
        findBooking,
        requestCancellation,
        requestModification,
        addFlight,
        updateFlight,
        deleteFlight,
        updateAirline,
        addAirport,
        updateTaxConfig,
        updateBookingStatus,
        addManualBooking,
        updateRefundStatus,
        updatePolicy,
        addPolicy,
        importRecords,
        toggleChannel,
        getAirline,
        getAirport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
