export type CabinClass = 'Economy' | 'Premium Economy' | 'Business';
export type PassengerType = 'Adult' | 'Child';
export type BookingChannel = 'Website' | 'Mobile App' | 'Travel Agency' | 'Airport Counter';
export type PaymentMethod = 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Mobile Wallet' | 'Cash';
export type PaymentStatus = 'Pending' | 'Successful' | 'Failed' | 'Refunded';
export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Cancellation Requested'
  | 'Modification Requested'
  | 'Cancelled';
export type RefundabilityOption = 'refundable' | 'non-refundable';
export type BaggageOptionType = 'none' | 'included' | 'additional';
export type TripType = 'one-way' | 'round-trip';
export type UserRole = 'customer' | 'admin';

export interface Airline {
  code: string;
  name: string;
  shortName: string;
  country: string;
  hubAirport: string;
  description: string;
  brandColor: string;
  accentColor: string;
  cabinBaggageKg: number;
  checkedBaggageEconomyKg: number;
  checkedBaggagePremiumKg: number;
  checkedBaggageBusinessKg: number;
  excessBagPerKgPkr: number;
  extraBag10KgPkr: number;
  extraBag20KgPkr: number;
  refundableSurchargePkr: number;
  refundableCancelFeePkr: number;
  nonRefundableCancelNote: string;
  changeFeePkr: number;
  refundPolicySummary: string;
  baggageSummary: string;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  isDomestic: boolean;
  imageUrl?: string;
  regionLabel: string;
  accentGradient: string;
}

export interface Flight {
  id: string;
  airlineCode: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string; // HH:mm
  arrivalTime: string; // HH:mm
  durationMinutes: number;
  stops: number;
  aircraft: string;
  availableSeats: number;
  // Base fares per ticket (PKR) by cabin class (adult reference; child calculated with fare rule)
  baseFaresPkr: Record<CabinClass, number>;
  childFareFactor: number; // e.g., 0.75 of adult base fare
  isRefundableAvailable: boolean;
  isActive: boolean;
}

export interface SearchCriteria {
  tripType: TripType;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  cabinClass: CabinClass;
  airlineCode: string; // '' means all 6 airlines
}

export interface SeatSelection {
  seatNumber: string;
  category: 'Standard' | 'Premium' | 'Extra Legroom';
  chargePkr: number;
}

export interface BaggageSelection {
  type: BaggageOptionType;
  label: string;
  extraWeightKg: number;
  pricePerPassengerPkr: number;
}

export interface PassengerDetail {
  id: string;
  firstName: string;
  lastName: string;
  passengerType: PassengerType;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  nationality: string;
  documentNumber: string;
  email: string;
  mobileNumber: string;
  outboundSeat?: string;
  returnSeat?: string;
}

export interface TaxConfig {
  ruleKey: string;
  label: string;
  ratePercent: number;
  applicableMethods: PaymentMethod[];
  description: string;
  isActive: boolean;
}

export interface FareBreakdown {
  outboundBaseAdultPkr: number;
  outboundBaseChildPkr: number;
  returnBaseAdultPkr: number;
  returnBaseChildPkr: number;
  baseFareTotalPkr: number;
  refundableChargePkr: number;
  baggageChargePkr: number;
  seatChargePkr: number;
  eligibleSubtotalPkr: number;
  taxRatePercent: number;
  taxApplies: boolean;
  localCardTaxPkr: number;
  finalAmountPkr: number;
  totalPassengers: number;
}

export interface BookingRecord {
  id: string;
  bookingReference: string;
  userId?: string;
  tripType: TripType;
  outboundFlightId: string;
  outboundFlightNumber: string;
  outboundAirlineCode: string;
  origin: string;
  destination: string;
  departureDate: string;
  returnFlightId?: string;
  returnFlightNumber?: string;
  returnAirlineCode?: string;
  returnDate?: string;
  cabinClass: CabinClass;
  refundability: RefundabilityOption;
  baggageLabel: string;
  bookingChannel: BookingChannel;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  cardLast4?: string;
  gatewayReference?: string;
  adults: number;
  children: number;
  numberOfTickets: number;
  baseFarePerTicketPkr: number;
  baseFareTotalPkr: number;
  refundableChargePkr: number;
  baggageChargePkr: number;
  seatChargePkr: number;
  eligibleSubtotalPkr: number;
  localCardTaxPkr: number;
  totalAmountPkr: number;
  passengers: PassengerDetail[];
  contactEmail: string;
  contactPhone: string;
  createdAt: string;
  cancellationReason?: string;
  modificationNote?: string;
  refundEligible?: boolean;
  refundEstimatePkr?: number;
}

export interface TravelPolicy {
  id: string;
  category: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  documentNumber: string;
  role: UserRole;
  createdAt: string;
}

export interface BookingDraft {
  search: SearchCriteria;
  outboundFlight: Flight | null;
  returnFlight: Flight | null;
  refundability: RefundabilityOption;
  baggage: BaggageSelection;
  outboundSeats: SeatSelection[];
  returnSeats: SeatSelection[];
  passengers: PassengerDetail[];
  paymentMethod: PaymentMethod;
  lastBookingReference: string | null;
}

export interface RefundRequest {
  id: string;
  bookingReference: string;
  airlineCode: string;
  passengerName: string;
  requestedReason: string;
  refundAmountPkr: number;
  penaltyPkr: number;
  status: 'Requested' | 'Approved' | 'Processed' | 'Rejected';
  createdAt: string;
}

export interface AppState {
  airlines: Airline[];
  airports: Airport[];
  flights: Flight[];
  bookings: BookingRecord[];
  occupiedSeats: Record<string, string[]>; // key: `${flightId}_${date}` -> seatNumbers
  taxConfig: TaxConfig;
  policies: TravelPolicy[];
  users: UserAccount[];
  refunds: RefundRequest[];
  currentUser: UserAccount | null;
  bookingChannels: { name: BookingChannel; description: string; isActive: boolean }[];
}
